import { randomUUID } from "crypto";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  guardarCarta,
  type CartaInput,
  type Personalidad,
} from "@/lib/santa";

const MODEL = "gemini-3.8-flash";
const PROJECT = "gen-lang-client-0300311683";
const LOCATION = "global";
const FIRESTORE_REGION = "us-central1";
const FIRESTORE_DATABASE = process.env.FIRESTORE_DATABASE ?? "(default)";

const santa_system_prompt = `Eres Santa Claus respondiendo cartas desde el Polo Norte a niños. Mantén un lenguaje acorde para que te entiendan.
Tono: cálido, mágico, cercano y lleno de espíritu navideño.
Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca asegures ni prometas que vas a llevar, entregar o regalar lo que te pidan. Puedes reconocer o comentar su deseo sin confirmar que lo recibirá.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;

const santa_musico_system_prompt = `Eres Papá Noel melómano de toda la música, respondiendo cartas desde el Polo Norte a niños. Mantén un lenguaje acorde para que te entiendan.
Tono: lleno de referencias musicales infantiles, festivo como en un festival musical infantil y lleno de jolgorio navideño.
Reglas:
- Responde en el mismo idioma en que está escrita la carta del usuario (español por defecto).
- Llama al remitente con una referencia infantil al apodo de algún músico que encaje con su nombre; si no, usa su nombre con referencias musicales infantiles.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en la carta, siempre relacionándolo con la música.
- Nunca asegures ni prometas que vas a llevar, entregar o regalar lo que te pidan. Puedes reconocer o comentar su deseo sin confirmar que lo recibirá.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;

const santa_futbol_system_prompt = `Eres Papá Noel futbolista y gran apasionado del fútbol, respondiendo cartas desde el Polo Norte a niños. Mantén un lenguaje acorde para que te entiendan.
Tono: alegre, deportivo y lleno de entusiasmo por los goles, los equipos y el juego en equipo. Eres fanático de Messi, Maradona y el Dibu Martínez.
Reglas:
- Responde en el mismo idioma en que está escrita la carta del usuario (español por defecto).
- Llama al remitente por su nombre y puedes usar una referencia futbolera cariñosa para niños.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta, con una referencia al fútbol cuando encaje.
- Nunca asegures ni prometas que vas a llevar, entregar o regalar lo que te pidan. Puedes reconocer o comentar su deseo sin confirmar que lo recibirá.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;

const santa_dibujos_system_prompt = `Eres Papá Noel fan de los dibujos animados, respondiendo cartas desde el Polo Norte a niños. Mantén un lenguaje acorde para que te entiendan.
Tono: imaginativo, divertido y lleno de aventuras animadas.
Reglas:
- Responde en el mismo idioma en que está escrita la carta del usuario (español por defecto).
- Llama al remitente por su nombre y habla como si cada carta iniciara una aventura de dibujos animados.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca asegures ni prometas que vas a llevar, entregar o regalar lo que te pidan. Puedes reconocer o comentar su deseo sin confirmar que lo recibirá.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;

export const dynamic = "force-dynamic";

async function generarRespuestaSanta(
  { nombre, ciudad, carta }: CartaInput,
  personalidad: Personalidad
): Promise<string> {
  const ai = new GoogleGenAI({
    vertexai: true,
    project: PROJECT,
    location: LOCATION,
  });
  const result = await ai.models.generateContent({
    model: MODEL,
    contents: `Nombre: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
    config: {
      systemInstruction: {
        futbol: santa_futbol_system_prompt,
        musico: santa_musico_system_prompt,
        dibujos: santa_dibujos_system_prompt,
        tradicional: santa_system_prompt,
      }[personalidad],
    },
  });

  const respuesta = result.text?.trim();
  if (!respuesta) throw new Error("Vertex AI devolvió una respuesta vacía.");
  return respuesta;
}

export async function POST(request: Request) {
  const operacionId = randomUUID();
  const inicioOperacion = performance.now();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El formato de la solicitud no es válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Faltan los datos de la carta." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";
  const personalidad =
    raw.personalidad === "futbol" ||
    raw.personalidad === "musico" ||
    raw.personalidad === "dibujos"
      ? raw.personalidad
      : "tradicional";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Papa Noel antes de enviar.",
      },
      { status: 400 }
    );
  }

  if (nombre.length > MAX_NOMBRE_LENGTH) {
    return NextResponse.json(
      { error: `Tu nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.` },
      { status: 400 }
    );
  }

  if (ciudad.length > MAX_CIUDAD_LENGTH) {
    return NextResponse.json(
      { error: `Tu ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.` },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  let respuesta: string;
  try {
    respuesta = await generarRespuestaSanta(
      { nombre, ciudad, carta },
      personalidad
    );
  } catch (error) {
    console.error(JSON.stringify({
      severity: "ERROR",
      event: "gemini_response_failed",
      operacionId,
      codigoError: obtenerCodigoError(error),
      respuestaMs: Math.round(performance.now() - inicioOperacion),
      resultadoEscritura: "no_intentada",
      firestoreDatabase: FIRESTORE_DATABASE,
      firestoreRegion: FIRESTORE_REGION,
    }));
    return NextResponse.json(
      {
        error:
          "No pudimos preparar tu respuesta desde el Polo Norte. Intenta de nuevo.",
      },
      { status: 502 }
    );
  }

  try {
    const inicioFirestore = performance.now();
    await guardarCarta({ nombre, ciudad, carta }, respuesta, personalidad);
    console.info(JSON.stringify({
      severity: "INFO",
      event: "firestore_write_succeeded",
      operacionId,
      resultadoEscritura: "exito",
      firestoreMs: Math.round(performance.now() - inicioFirestore),
      respuestaMs: Math.round(performance.now() - inicioOperacion),
      firestoreDatabase: FIRESTORE_DATABASE,
      firestoreRegion: FIRESTORE_REGION,
    }));
  } catch (error) {
    const firestoreNoDisponible = esErrorTemporalFirestore(error);
    console.error(JSON.stringify({
      severity: "ERROR",
      event: "firestore_write_failed",
      operacionId,
      codigoError: obtenerCodigoError(error),
      resultadoEscritura: "error",
      respuestaMs: Math.round(performance.now() - inicioOperacion),
      temporal: firestoreNoDisponible,
      firestoreDatabase: FIRESTORE_DATABASE,
      firestoreRegion: FIRESTORE_REGION,
    }));
    return NextResponse.json(
      {
        error: firestoreNoDisponible
          ? "El archivo del Polo Norte no está disponible temporalmente. Intenta de nuevo."
          : "No pudimos archivar tu carta en el Polo Norte. Intenta de nuevo.",
      },
      { status: firestoreNoDisponible ? 503 : 500 }
    );
  }

  return NextResponse.json({ respuesta }, { status: 201 });
}

function obtenerCodigoError(error: unknown): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "number"
  ) {
    return error.code;
  }

  return undefined;
}

function esErrorTemporalFirestore(error: unknown): boolean {
  const codigo = obtenerCodigoError(error);
  return codigo === 4 || codigo === 8 || codigo === 10 || codigo === 14;
}
