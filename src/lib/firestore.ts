import "server-only";

import { Firestore, type Timestamp } from "@google-cloud/firestore";

const DEFAULT_PROJECT_ID = "gen-lang-client-0300311683";
const DEFAULT_DATABASE_ID = "(default)";
const DEFAULT_CARTAS_COLLECTION = "cartas";

export const FIRESTORE_CONFIG = {
  projectId: process.env.GOOGLE_CLOUD_PROJECT ?? DEFAULT_PROJECT_ID,
  databaseId: process.env.FIRESTORE_DATABASE ?? DEFAULT_DATABASE_ID,
  cartasCollection: process.env.FIRESTORE_CARTAS_COLLECTION ?? DEFAULT_CARTAS_COLLECTION,
} as const;

const globalForFirestore = globalThis as unknown as {
  __firestore?: Firestore;
};

export type Personalidad = "futbol" | "musico" | "dibujos" | "tradicional";

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  personalidad: Personalidad;
  creadaEn: string;
}

export interface CartaDocumento {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  personalidad: Personalidad;
  creadaEn: Timestamp;
}

export function obtenerFirestore(): Firestore {
  if (!globalForFirestore.__firestore) {
    globalForFirestore.__firestore = new Firestore({
      projectId: FIRESTORE_CONFIG.projectId,
      databaseId: FIRESTORE_CONFIG.databaseId,
    });
  }

  return globalForFirestore.__firestore;
}
