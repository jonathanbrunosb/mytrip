import { getApps, initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, initializeFirestore, onSnapshot, persistentLocalCache, setDoc, writeBatch, type Firestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import { useTrip } from '../store.ts';
import type { Expense } from '../types.ts';
import { FIREBASE_CONFIG } from './firebaseConfig.ts';
import { clean, diffShared, newTripCode, SHARED_KEYS } from './syncModel.ts';

export const syncAvailable = !!FIREBASE_CONFIG;
export type SyncStatus = 'off' | 'conectando' | 'sincronizado' | 'offline' | 'erro';

let db: Firestore | null = null;
let stop: (() => void) | null = null;
let applying = false;
const listeners = new Set<(s: SyncStatus, msg?: string) => void>();
let status: SyncStatus = 'off';
const setStatus = (s: SyncStatus, msg?: string) => { status = s; listeners.forEach(l => l(s, msg)); };
export const onStatus = (l: (s: SyncStatus, msg?: string) => void) => { listeners.add(l); l(status); return () => { listeners.delete(l); }; };

async function ready(): Promise<Firestore> {
  if (!FIREBASE_CONFIG) throw new Error('Compartilhamento ainda não configurado.');
  if (!db) {
    const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
    // Cache local (IndexedDB): funciona sem internet e envia quando voltar.
    db = initializeFirestore(app, Platform.OS === 'web' ? { localCache: persistentLocalCache() } : {});
  }
  const auth = getAuth();
  if (!auth.currentUser) await signInAnonymously(auth);
  return db;
}

const tripRef = (d: Firestore, code: string) => doc(d, 'trips', code);
const expCol = (d: Firestore, code: string) => collection(d, 'trips', code, 'expenses');
const sortExp = (a: Expense, b: Expense) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id);

/** Aplica no aparelho o que veio da nuvem sem reenviar (evita eco). */
function applyRemote(patch: Record<string, unknown>) { applying = true; try { useTrip.setState(patch as any); } finally { applying = false; } }

async function start(code: string) {
  stop?.();
  setStatus('conectando');
  const d = await ready();
  const offDoc = onSnapshot(tripRef(d, code), { includeMetadataChanges: true }, snap => {
    if (!snap.exists()) { setStatus('erro', 'Viagem não encontrada.'); return; }
    if (!snap.metadata.hasPendingWrites) { const data = snap.data(); const patch: Record<string, unknown> = {}; SHARED_KEYS.forEach(k => { if (k in data) patch[k] = data[k] ?? undefined; }); applyRemote(patch); }
    setStatus(snap.metadata.fromCache ? 'offline' : 'sincronizado');
  }, e => setStatus('erro', e.message));
  const offExp = onSnapshot(expCol(d, code), snap => { applyRemote({ expenses: snap.docs.map(x => x.data() as Expense).sort(sortExp) }); }, e => setStatus('erro', e.message));
  const offLocal = useTrip.subscribe((next, prev) => {
    if (applying) return;
    const ch = diffShared(prev, next); if (ch.empty) return;
    const b = writeBatch(d);
    if (Object.keys(ch.patch).length) b.set(tripRef(d, code), clean(ch.patch), { merge: true });
    ch.upsert.forEach(e => b.set(doc(expCol(d, code), e.id), clean(e)));
    ch.remove.forEach(id => b.delete(doc(expCol(d, code), id)));
    b.commit().catch(e => setStatus('erro', e.message));
  });
  stop = () => { offDoc(); offExp(); offLocal(); stop = null; setStatus('off'); };
}

/** Sobe a viagem deste aparelho para a nuvem e devolve o código do convite. */
export async function shareTrip(): Promise<string> {
  const d = await ready(), s = useTrip.getState(), code = newTripCode();
  const shared: Record<string, unknown> = {}; SHARED_KEYS.forEach(k => { shared[k] = (s as any)[k] ?? null; });
  const b = writeBatch(d);
  b.set(tripRef(d, code), clean({ ...shared, createdAt: new Date().toISOString() }));
  s.expenses.forEach(e => b.set(doc(expCol(d, code), e.id), clean(e)));
  await b.commit();
  useTrip.setState({ shareCode: code });
  await start(code);
  return code;
}

/** Entra numa viagem compartilhada: os dados da nuvem substituem os deste aparelho. */
export async function joinTrip(code: string) {
  const d = await ready();
  const snap = await getDoc(tripRef(d, code));
  if (!snap.exists()) throw new Error('Código não encontrado. Confira o link do convite.');
  useTrip.setState({ shareCode: code });
  await start(code);
}

export function leaveTrip() { stop?.(); useTrip.setState({ shareCode: undefined }); }
export async function resume() { const c = useTrip.getState().shareCode; if (c && syncAvailable) await start(c).catch(e => setStatus('erro', e.message)); }
export const inviteUrl = (code: string) => `https://jonathanbrunosb.github.io/mytrip/?v=${code}`;
