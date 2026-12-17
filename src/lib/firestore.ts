import "server-only";

import { randomUUID } from "crypto";
import {
  FieldValue,
  Firestore,
  Timestamp,
  type CollectionReference,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "@google-cloud/firestore";

import type { CartaInput } from "@/lib/santa";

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
  expiraEn: string;
}

export interface CartaDocumento {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  personalidad: Personalidad;
  creadaEn: Timestamp;
  expiraEn: Timestamp;
}

const MAX_CARTAS_RECIENTES = 50;
const DIAS_RETENCION = 7;

export function obtenerFirestore(): Firestore {
  validarEntornoFirestore();

  if (!globalForFirestore.__firestore) {
    globalForFirestore.__firestore = new Firestore({
      projectId: FIRESTORE_CONFIG.projectId,
      databaseId: FIRESTORE_CONFIG.databaseId,
    });
  }

  return globalForFirestore.__firestore;
}

function validarEntornoFirestore(): void {
  const usandoEmulador = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

  if (process.env.NODE_ENV === "production" && usandoEmulador) {
    throw new Error("FIRESTORE_EMULATOR_HOST no está permitido en producción.");
  }

  if (process.env.NODE_ENV === "test" && !usandoEmulador) {
    throw new Error("Las pruebas de Firestore requieren FIRESTORE_EMULATOR_HOST.");
  }
}

export function obtenerColeccionCartas(): CollectionReference<DocumentData> {
  return obtenerFirestore().collection(FIRESTORE_CONFIG.cartasCollection);
}

export async function guardarCarta(
  input: CartaInput,
  respuesta: string,
  personalidad: Personalidad
): Promise<CartaRegistro> {
  const id = randomUUID();
  const referencia = obtenerColeccionCartas().doc(id);
  const expiraEn = calcularExpiracion();
  const resultado = await referencia.create({
    id,
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    personalidad,
    creadaEn: FieldValue.serverTimestamp(),
    expiraEn,
  });

  return {
    id,
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    personalidad,
    creadaEn: resultado.writeTime.toDate().toISOString(),
    expiraEn: expiraEn.toDate().toISOString(),
  };
}

export async function obtenerCartasRecientes(
  limite = MAX_CARTAS_RECIENTES
): Promise<CartaRegistro[]> {
  const limiteSeguro = normalizarLimite(limite);
  const snapshot = await obtenerColeccionCartas()
    .orderBy("creadaEn", "desc")
    .limit(limiteSeguro)
    .get();

  const cartas: CartaRegistro[] = [];

  for (const documento of snapshot.docs) {
    const carta = normalizarCartaDocumento(documento);
    if (carta) {
      cartas.push(carta);
    }
  }

  return cartas;
}

function normalizarCartaDocumento(
  documento: QueryDocumentSnapshot<DocumentData>
): CartaRegistro | null {
  const datos = documento.data();

  if (
    datos.id !== documento.id ||
    !esTexto(datos.nombre) ||
    !esTexto(datos.ciudad) ||
    !esTexto(datos.carta) ||
    !esTexto(datos.respuesta) ||
    !esPersonalidad(datos.personalidad) ||
    !esTimestamp(datos.creadaEn) ||
    !esTimestamp(datos.expiraEn)
  ) {
    console.warn("Se ignoró un documento de carta incompatible", {
      documentoId: documento.id,
    });
    return null;
  }

  return {
    id: documento.id,
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    personalidad: datos.personalidad,
    creadaEn: datos.creadaEn.toDate().toISOString(),
    expiraEn: datos.expiraEn.toDate().toISOString(),
  };
}

function normalizarLimite(limite: number): number {
  if (!Number.isFinite(limite)) return MAX_CARTAS_RECIENTES;
  return Math.min(MAX_CARTAS_RECIENTES, Math.max(1, Math.trunc(limite)));
}

function esTexto(valor: unknown): valor is string {
  return typeof valor === "string";
}

function esPersonalidad(valor: unknown): valor is Personalidad {
  return (
    valor === "futbol" ||
    valor === "musico" ||
    valor === "dibujos" ||
    valor === "tradicional"
  );
}

function esTimestamp(valor: unknown): valor is Timestamp {
  return (
    typeof valor === "object" &&
    valor !== null &&
    "toDate" in valor &&
    typeof valor.toDate === "function"
  );
}

function calcularExpiracion(): Timestamp {
  const fecha = new Date();
  fecha.setUTCHours(0, 0, 0, 0);
  fecha.setUTCDate(fecha.getUTCDate() + DIAS_RETENCION + 1);
  return Timestamp.fromDate(fecha);
}
