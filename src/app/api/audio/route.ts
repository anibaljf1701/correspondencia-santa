import { TextToSpeechClient } from "@google-cloud/text-to-speech";
import { NextResponse } from "next/server";

const PROJECT = "gen-lang-client-0300311683";
const MAX_TEXT_LENGTH = 4000;
const TTS_MODEL = "gemini-2.5-flash-tts";
const VOICE_PROMPT = `Usa una sola voz masculina de hombre mayor, como un abuelo afectuoso que les lee una carta a sus nietos. Timbre grave, cálido y ligeramente rasposo; ritmo pausado, respiración tranquila y pausas naturales entre ideas, como una narración junto al árbol de Navidad. Habla en español con acento rioplatense argentino suave y natural; evita el acento peninsular. Mantén exactamente esta misma edad vocal, timbre, acento y cadencia para cualquier personalidad. No actúes de más ni cambies a una voz juvenil o de locutor.`;
const PERSONALIDADES = ["futbol", "musico", "dibujos", "tradicional"] as const;

const client = new TextToSpeechClient({ projectId: PROJECT });

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "La solicitud de audio no tiene un formato válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Falta el texto de la carta." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
  const personalidad = raw.personalidad;

  if (!text || text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: `El texto debe tener entre 1 y ${MAX_TEXT_LENGTH} caracteres.` },
      { status: 400 }
    );
  }

  if (
    typeof personalidad !== "string" ||
    !PERSONALIDADES.includes(personalidad as (typeof PERSONALIDADES)[number])
  ) {
    return NextResponse.json(
      { error: "La personalidad seleccionada no es válida." },
      { status: 400 }
    );
  }

  try {
    const [result] = await client.synthesizeSpeech({
      input: { text, prompt: VOICE_PROMPT },
      voice: {
        languageCode: "es-US",
        name: "Charon",
        modelName: TTS_MODEL,
        ssmlGender: "MALE",
      },
      audioConfig: {
        audioEncoding: "MP3",
        speakingRate: 0.88,
      },
    });

    if (!result.audioContent) {
      throw new Error("Cloud Text-to-Speech devolvió audio vacío.");
    }

    return new Response(Buffer.from(result.audioContent as Uint8Array), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "No pudimos generar la voz. Verifica que Cloud Text-to-Speech esté habilitado y que tu cuenta tenga permisos en el proyecto.",
      },
      { status: 502 }
    );
  }
}
