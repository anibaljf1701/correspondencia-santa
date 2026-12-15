import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  MAX_CARTA_LENGTH,
  guardarCarta,
  obtenerCartasRecientes,
  type CartaInput,
} from "@/lib/santa";

const MODEL = "gemini-3.8-flash";
const PROJECT = "gen-lang-client-0300311683";
const LOCATION = "global";
const santa_system_prompt = `Eres Santa Claus respondiendo cartas desde el Polo Norte.
Tono: cálido, mágico, cercano y lleno de espíritu navideño.
Reglas:
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto).
- Llama al remitente por su apodo si lo incluyó.
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.`;

export const dynamic = "force-dynamic";

async function generarRespuestaSanta({ nombre, ciudad, carta }: CartaInput): Promise<string> {
  const ai = new GoogleGenAI({
    vertexai: true,
    project: PROJECT,
    location: LOCATION,
  });
  const result = await ai.models.generateContent({
    model: MODEL,
    contents: `Nombre: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
    config: { systemInstruction: santa_system_prompt },
  });

  const respuesta = result.text?.trim();
  if (!respuesta) throw new Error("Vertex AI devolvió una respuesta vacía.");
  return respuesta;
}

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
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

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Papa Noel antes de enviar.",
      },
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

  try {
    const respuesta = await generarRespuestaSanta({ nombre, ciudad, carta });
    guardarCarta({ nombre, ciudad, carta }, respuesta);
    return NextResponse.json({ respuesta }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No pudimos preparar tu respuesta desde el Polo Norte. Intenta de nuevo." },
      { status: 502 }
    );
  }
}
