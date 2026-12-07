import type { FirebaseOptions } from 'firebase/app';

// Configuração pública do app Web do Firebase (Console → Configurações do projeto → Seus apps → SDK).
// Estes valores NÃO são segredo: a proteção fica nas regras do Firestore (firestore.rules).
// Enquanto for null, o compartilhamento aparece como "não configurado" e o app segue 100% local.
export const FIREBASE_CONFIG: FirebaseOptions | null = null;
