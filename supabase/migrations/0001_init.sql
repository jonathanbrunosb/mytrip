-- Roteiro: esquema inicial. Tudo pertence a uma viagem; o acesso é por membro da viagem (RLS).
create extension if not exists "pgcrypto";

create table trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  base_currency char(3) not null default 'BRL',
  created_at timestamptz not null default now()
);
create table trip_members (
  trip_id uuid references trips(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'editor' check (role in ('owner','editor','viewer')),
  primary key (trip_id, user_id)
);
create table trip_cities (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  code text not null, name text not null, start_date date not null, end_date date not null,
  hotel_name text, hotel_lat double precision, hotel_lng double precision,
  check (end_date >= start_date)
);
create table places (
  id uuid primary key default gen_random_uuid(),
  google_place_id text unique,          -- só o ID do Google é guardado; nota e fotos vêm em tempo real (termos do Places)
  name text not null, address text, lat double precision not null, lng double precision not null, category text
);
create table itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  day date not null, start_time time not null, duration_min int not null default 60 check (duration_min >= 0),
  place_id uuid references places(id), title text not null,
  cost_estimate numeric(12,2) not null default 0, cost_currency char(3) not null default 'USD',
  origin text not null check (origin in ('gerado','instagram','sugestao','manual','voo')),
  archived_at timestamptz,               -- nada é apagado: item excluído fica arquivado
  updated_at timestamptz not null default now(), updated_by uuid default auth.uid()
);
create index on itinerary_items (trip_id, day, start_time) where archived_at is null;
create table saved_posts (
  id text not null, trip_id uuid not null references trips(id) on delete cascade,
  author text, url text not null, summary text, city_code text,
  kind text check (kind in ('lugar','restaurante','compras','passeio','dica')),
  place_id uuid references places(id), item_id uuid references itinerary_items(id) on delete set null,
  primary key (trip_id, id)
);
create table suggestion_status (
  trip_id uuid references trips(id) on delete cascade, suggestion_key text,
  status text not null check (status in ('quero','fui','descartada')),
  primary key (trip_id, suggestion_key)
);
create table expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  spent_on date not null, description text not null, category text not null,
  paid_by text not null, amount numeric(12,2) not null check (amount > 0), currency char(3) not null,
  fx_rate numeric(12,6) not null check (fx_rate > 0),  -- cotação gravada no lançamento: histórico imutável
  fx_source text not null default 'PTAX',
  amount_brl numeric(14,2) generated always as (round(amount * fx_rate, 2)) stored,
  created_at timestamptz not null default now(), created_by uuid default auth.uid()
);
create table budgets (trip_id uuid references trips(id) on delete cascade, category text, amount_brl numeric(14,2) not null, primary key (trip_id, category));

-- Trilha de auditoria simples para gastos (quem mudou o quê e quando).
create table expense_audit (id bigserial primary key, expense_id uuid, action text, old_row jsonb, new_row jsonb, at timestamptz default now(), by uuid default auth.uid());
create function log_expense() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into expense_audit(expense_id, action, old_row, new_row) values (coalesce(new.id, old.id), tg_op, to_jsonb(old), to_jsonb(new));
  return coalesce(new, old);
end $$;
create trigger expenses_audit after insert or update or delete on expenses for each row execute function log_expense();

-- RLS: só membros da viagem leem e escrevem.
create function is_member(t uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from trip_members where trip_id = t and user_id = auth.uid()) or exists (select 1 from trips where id = t and owner_id = auth.uid())
$$;
alter table trips enable row level security;
create policy trips_rw on trips for all using (is_member(id)) with check (owner_id = auth.uid());
do $$ declare t text; begin
  foreach t in array array['trip_members','trip_cities','itinerary_items','saved_posts','suggestion_status','expenses','budgets'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy %I on %I for all using (is_member(trip_id)) with check (is_member(trip_id))', t || '_member', t);
  end loop;
end $$;
alter table places enable row level security;
create policy places_read on places for select using (auth.role() = 'authenticated');
create policy places_insert on places for insert with check (auth.role() = 'authenticated');
alter table expense_audit enable row level security;
create policy audit_read on expense_audit for select using (exists (select 1 from expenses e where e.id = expense_id and is_member(e.trip_id)));
