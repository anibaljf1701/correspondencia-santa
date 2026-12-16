"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

const MAX_CARTA_LENGTH = 500;
const ANIMACION_DURACION_MS = 8000;

interface PostalRespuesta {
  nombre: string;
  ciudad: string;
  respuesta: string;
  creadaEn: string;
  personalidad: Personalidad;
}

type PasoFlujo = "escribir" | "animacion" | "respuesta";
type Personalidad = "futbol" | "musico" | "dibujos" | "tradicional";

const PERSONALIDADES: { id: Personalidad; nombre: string; imagen: string }[] = [
  {
    id: "futbol",
    nombre: "Papá Noel Futbolista",
    imagen: "/papa-noel-futbol.jpg",
  },
  {
    id: "musico",
    nombre: "Papá Noel de la Música y Danza",
    imagen: "/papa-noel-musica.jpg",
  },
  {
    id: "dibujos",
    nombre: "Papá Noel Fan de los Dibujitos",
    imagen: "/papa-noel-dibujos.jpg",
  },
  {
    id: "tradicional",
    nombre: "Papá Noel Tradicional",
    imagen: "/papa-noel-tradicional.jpg",
  },
];

function SantaAvatar({ size = 72 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 52 52"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="26" cy="26" r="24" stroke="#1F4A33" strokeWidth="1.5" />
      <path d="M13 20C14 9 20 5 26 5C33 5 38 10 39 20H13Z" fill="#1F4A33" stroke="#1F4A33" strokeWidth="1.5" />
      <circle cx="39" cy="8" r="4" fill="#fdfaf5" stroke="#1F4A33" strokeWidth="1" />
      <path d="M12 19C15 16 37 16 40 19V23C34 21 18 21 12 23V19Z" fill="#fdfaf5" stroke="#1F4A33" strokeWidth="1" />
      <circle cx="26" cy="27" r="10" fill="#f3d2bd" stroke="#1F4A33" strokeWidth="1" />
      <circle cx="22" cy="25" r="1.2" fill="#1F4A33" />
      <circle cx="30" cy="25" r="1.2" fill="#1F4A33" />
      <circle cx="26" cy="29" r="2.2" fill="#4E7D5B" opacity="0.75" />
      <path d="M16 31C17 42 22 45 26 45C30 45 35 42 36 31C33 35 29 36 26 36C23 36 19 35 16 31Z" fill="#fdfaf5" stroke="#1F4A33" strokeWidth="1" />
      <path d="M23 31C24 32 28 32 29 31C28 34 24 34 23 31Z" fill="#4E7D5B" />
    </svg>
  );
}

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [paso, setPaso] = useState<PasoFlujo>("escribir");
  const [error, setError] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<PostalRespuesta | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioCargando, setAudioCargando] = useState(false);
  const [errorAudio, setErrorAudio] = useState<string | null>(null);
  const [mostrarSelector, setMostrarSelector] = useState(true);
  const [personalidadSeleccionada, setPersonalidadSeleccionada] =
    useState<Personalidad | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Papa Noel antes de enviar."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setPaso("animacion");

    try {
      const [res] = await Promise.all([
        fetch("/api/carta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            personalidad: personalidadSeleccionada ?? "tradicional",
          }),
        }),
        esperar(ANIMACION_DURACION_MS),
      ]);

      const data = (await res.json()) as {
        respuesta?: string;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setError(
          data.error ?? "No pudimos entregar tu carta al Polo Norte. Intenta de nuevo."
        );
        setPaso("escribir");
        return;
      }

      setPostalActual({
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        respuesta: data.respuesta,
        creadaEn: new Date().toISOString(),
        personalidad: personalidadSeleccionada ?? "tradicional",
      });
      setAudioUrl(null);
      setErrorAudio(null);
      setCarta("");
      setPaso("respuesta");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Por favor intenta nuevamente."
      );
      setPaso("escribir");
    }
  }

  async function generarAudioCarta() {
    if (!postalActual || audioCargando) return;

    setAudioCargando(true);
    setErrorAudio(null);

    try {
      const response = await fetch("/api/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: postalActual.respuesta,
          personalidad: postalActual.personalidad,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "No se pudo preparar el audio.");
      }

      setAudioUrl(URL.createObjectURL(await response.blob()));
    } catch (audioError) {
      setErrorAudio(
        audioError instanceof Error
          ? audioError.message
          : "Ocurrió un problema al preparar la voz de Papa Noel."
      );
    } finally {
      setAudioCargando(false);
    }
  }

  function volverAEscribir() {
    setError(null);
    setPostalActual(null);
    setAudioUrl(null);
    setErrorAudio(null);
    setPaso("escribir");
    setPersonalidadSeleccionada(null);
    setMostrarSelector(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[#3d2718]">
      {/* Fondo animado continuo tipo GIF */}
      <div
        className="winter-bg-layer pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <header className="mb-8 text-center">
          <div className="font-heading mb-3 inline-flex items-center gap-2 rounded-full border-2 border-[#4E7D5B] bg-[#88000f] px-4 py-1.5 text-xs uppercase tracking-wider text-white shadow-md">
            <span className="text-[#c1d2cf]" aria-hidden="true">
              ❄
            </span>
            Oficina Postal del Polo Norte
            <span className="text-[#c1d2cf]" aria-hidden="true">
              ❄
            </span>
          </div>
          <h1 className="font-heading text-3xl tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl">
            La Correspondencia de{" "}
            <span className="text-white">
              Papa Noel
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base font-medium text-white sm:text-lg">
            Escribe tu carta para Papa Noel y envíala en el próximo trineo rumbo al
            Polo Norte.
          </p>
        </header>

        {/* PASO 1: Recuadro centrado transparente con campos visibles */}
        {paso === "escribir" && (
          <main className="mx-auto w-full max-w-2xl">
            <section
              aria-labelledby="titulo-formulario"
              className="font-serif-festive rounded-2xl bg-[#3d2718]/20 p-6 shadow-xl backdrop-blur-xs sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-white/35 pb-4">
                <div>
                  <h2
                    id="titulo-formulario"
                    className="font-serif-festive text-2xl font-medium text-[#fdfaf5]"
                  >
                    Escribe tu carta
                  </h2>
                  <p className="mt-1 text-sm text-[#f3e7d5]">
                    Completa los tres campos para enviarla al Polo Norte.
                  </p>
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center"
                  aria-label="Sobre para Papa Noel"
                  role="img"
                >
                  <svg
                    width="24"
                    height="18"
                    viewBox="0 0 24 18"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x="1" y="1" width="22" height="16" rx="2" fill="#4E7D5B" stroke="#fdfaf5" strokeWidth="1.5" />
                    <path d="M2.5 3L12 10L21.5 3" stroke="#1F4A33" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2.5 15L8.5 9.5M21.5 15L15.5 9.5" stroke="#1F4A33" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
              </div>

              <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nombre"
                      className="mb-1.5 block text-sm font-medium text-[#fdfaf5]"
                    >
                      Tu nombre
                    </label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      required
                      maxLength={80}
                      value={nombre}
                      onChange={(e) => {
                        setNombre(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Ej. Sofía"
                      className="font-letter w-full rounded-xl border-2 border-white/70 bg-[#fbf6ee]/95 px-4 py-2.5 text-base text-[#3d2718] placeholder:text-[#785034]/75 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ciudad"
                      className="mb-1.5 block text-sm font-medium text-[#fdfaf5]"
                    >
                      Tu ciudad
                    </label>
                    <input
                      id="ciudad"
                      name="ciudad"
                      type="text"
                      required
                      maxLength={80}
                      value={ciudad}
                      onChange={(e) => {
                        setCiudad(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Ej. Santiago"
                      className="font-letter w-full rounded-xl border-2 border-white/70 bg-[#fbf6ee]/95 px-4 py-2.5 text-base text-[#3d2718] placeholder:text-[#785034]/75 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/25"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="carta"
                      className="block text-sm font-medium text-[#fdfaf5]"
                    >
                      Tu carta para Papa Noel
                    </label>
                    <span
                      className={`text-xs font-bold ${
                        caracteresRestantes < 40
                          ? "text-[#ffd8d8]"
                          : "text-[#f3e7d5]"
                      }`}
                    >
                      {carta.length} / {MAX_CARTA_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="carta"
                    name="carta"
                    rows={6}
                    required
                    maxLength={MAX_CARTA_LENGTH}
                    value={carta}
                    onChange={(e) => {
                      setCarta(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Querido Papa Noel, este año quiero contarte..."
                    className="font-letter w-full resize-y rounded-xl border-2 border-white/70 bg-[#fbf6ee]/95 px-4 py-3 text-base leading-relaxed text-[#3d2718] placeholder:text-[#785034]/75 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/25"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#88000f] bg-[#fbf6ee] px-4 py-3 text-sm font-semibold text-[#88000f]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#4E7D5B] bg-[#88000f] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#4E7D5B]/40"
                >
                  <span aria-hidden="true">🛷</span>
                  <span>Enviar carta al Polo Norte</span>
                </button>
              </form>
            </section>
          </main>
        )}

        {/* PASO 2: Animación fluida de reparto de cartas */}
        {paso === "animacion" && (
          <main className="relative mx-auto flex min-h-[380px] w-full flex-col items-center justify-center">
            <div className="pointer-events-none fixed inset-x-0 top-1/2 z-30 -translate-y-1/2 overflow-hidden py-20">
              <div className="sleigh-scene santa-sleigh-track relative inline-flex h-[230px] items-center">
                {/* Cartas lanzadas claramente desde el saco */}
                <div className="mail-thrower absolute left-[5px] top-[58px] z-20 h-36 w-28" aria-hidden="true">
                  <span className="mail-letter mail-letter-one">✉️</span>
                  <span className="mail-letter mail-letter-two">💌</span>
                  <span className="mail-letter mail-letter-three">✉️</span>
                  <span className="mail-letter mail-letter-four">💌</span>
                  <span className="mail-letter mail-letter-five">✉️</span>
                  <span className="mail-letter mail-letter-six">💌</span>
                  <span className="mail-letter mail-letter-seven">✉️</span>
                  <span className="mail-letter mail-letter-eight">💌</span>
                  <span className="mail-letter mail-letter-nine">✉️</span>
                  <span className="mail-letter mail-letter-ten">💌</span>
                  <span className="mail-letter mail-letter-eleven">✉️</span>
                  <span className="mail-letter mail-letter-twelve">💌</span>
                  <span className="mail-letter mail-letter-thirteen">✉️</span>
                  <span className="mail-letter mail-letter-fourteen">💌</span>
                </div>

                <svg
                  width="520"
                  height="220"
                  viewBox="0 0 520 220"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Papa Noel repartiendo cartas desde su trineo con dos renos"
                  className="drop-shadow-lg"
                >
                  <g className="sleigh-sparkles" fill="#fdfaf5">
                    <circle cx="40" cy="72" r="2" />
                    <circle cx="92" cy="42" r="1.5" />
                    <circle cx="172" cy="28" r="2" />
                    <circle cx="270" cy="46" r="1.5" />
                    <circle cx="430" cy="38" r="2" />
                    <circle cx="486" cy="70" r="1.5" />
                  </g>

                  {/* Trineo */}
                  <path d="M30 178H172C192 178 201 164 194 150" stroke="#f5efe6" strokeWidth="7" strokeLinecap="round" />
                  <path d="M58 178V152M145 178V152" stroke="#f5efe6" strokeWidth="5" strokeLinecap="round" />
                  <path d="M42 132C42 158 64 166 91 166H154C170 166 180 151 176 132H145L132 148H78L58 128Z" fill="#88000f" stroke="#f3e4c8" strokeWidth="3" strokeLinejoin="round" />
                  <path d="M62 132H162" stroke="#f3e4c8" strokeWidth="2" opacity="0.7" />

                  {/* Saco abierto y cartas visibles */}
                  <g className="letter-bag">
                    <path d="M42 126C43 104 60 94 78 99C94 103 104 116 100 132Z" fill="#785034" stroke="#f3e4c8" strokeWidth="3" />
                    <path d="M48 109L63 101M58 98L68 88M71 101L83 91" stroke="#f3e4c8" strokeWidth="2" strokeLinecap="round" />
                    <path d="M58 98L51 92M68 88L76 79M83 91L93 82" stroke="#fdfaf5" strokeWidth="2.5" strokeLinecap="round" />
                  </g>

                  {/* Papa Noel */}
                  <g className="santa-bob">
                    <circle cx="112" cy="124" r="17" fill="#88000f" />
                    <circle cx="112" cy="104" r="12" fill="#fde2c8" />
                    <path d="M100 109Q112 124 124 109Z" fill="#fdfaf5" />
                    <path d="M100 99L112 78L124 99Z" fill="#88000f" stroke="#fdfaf5" strokeWidth="2" />
                    <circle cx="112" cy="77" r="5" fill="#fdfaf5" />
                    <circle cx="108" cy="104" r="1.5" fill="#3d2718" />
                    <circle cx="116" cy="104" r="1.5" fill="#3d2718" />
                    <circle cx="112" cy="109" r="2.5" fill="#88000f" />
                  </g>

                  {/* Riendas */}
                  <path d="M132 120Q202 128 250 118M132 120Q250 142 340 118" stroke="#f3e4c8" strokeWidth="2.5" strokeDasharray="6 4" />

                  {/* Reno trasero */}
                  <g className="reindeer reindeer-one" transform="translate(238, 112)">
                    <ellipse cx="26" cy="30" rx="20" ry="12" fill="#785034" />
                    <path d="M12 40L7 68M22 42L19 68M32 42L36 68M42 40L48 68" stroke="#5c3b24" strokeWidth="5" strokeLinecap="round" />
                    <path d="M38 24L48 11L55 15L50 30Z" fill="#785034" />

                    {/* Cuernos ramificados */}
                    <g fill="none" stroke="#f3e4c8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M43 13L39 2M43 13L47 4M39 2L35 -3M39 2L42 -5" />
                      <path d="M49 12L54 2M49 12L51 4M54 2L58 -3M54 2L57 -5" />
                    </g>

                    <circle cx="55" cy="14" r="2.5" fill="#3d2718" />
                  </g>

                  {/* Rodolfo, claramente delante y más abajo */}
                  <g className="reindeer reindeer-two" transform="translate(330, 106)">
                    <ellipse cx="26" cy="34" rx="20" ry="12" fill="#785034" />
                    <path d="M12 44L7 74M22 46L19 74M32 46L36 74M42 44L48 74" stroke="#5c3b24" strokeWidth="5" strokeLinecap="round" />
                    <path d="M38 28L48 15L55 19L50 34Z" fill="#785034" />

                    {/* Cuernos ramificados */}
                    <g fill="none" stroke="#f3e4c8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M43 17L39 6M43 17L47 8M39 6L35 1M39 6L42 -1" />
                      <path d="M49 16L54 6M49 16L51 8M54 6L58 1M54 6L57 -1" />
                    </g>

                    <circle cx="57" cy="19" r="4.5" fill="#88000f" className="rudolph-nose" />
                  </g>

                  {/* Estela de estrellas */}
                  <g className="star-trail" fill="#fdfaf5">
                    <path d="M40 188L43 194L49 197L43 200L40 206L37 200L31 197L37 194Z" />
                    <path d="M82 174L85 180L91 183L85 186L82 192L79 186L73 183L79 180Z" />
                    <path d="M126 186L129 192L135 195L129 198L126 204L123 198L117 195L123 192Z" />
                    <path d="M170 170L173 176L179 179L173 182L170 188L167 182L161 179L167 176Z" />
                    <path d="M215 188L218 194L224 197L218 200L215 206L212 200L206 197L212 194Z" />
                    <circle cx="58" cy="199" r="2" />
                    <circle cx="108" cy="178" r="1.8" />
                    <circle cx="150" cy="197" r="2" />
                    <circle cx="195" cy="181" r="1.8" />
                    <circle cx="242" cy="199" r="2" />
                  </g>

                  {/* Estela de nieve */}
                  <path className="snow-trail" d="M38 194C122 194 184 205 276 194C350 186 422 204 494 194" stroke="#c1d2cf" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 12" />
                </svg>
              </div>
            </div>

            <div className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl bg-[#3d2718]/60 px-6 py-4 text-center text-white shadow-xl backdrop-blur-md">
              <p className="text-xl font-bold text-white">
                Los elfos entregaron tu carta...
              </p>
              <p className="mt-1 text-sm text-white">
                Papa Noel ya está repartiendo las cartas.
              </p>
            </div>
          </main>
        )}

        {/* PASO 3: Respuesta de Papa Noel en formato carta antigua / papiro */}
        {paso === "respuesta" && postalActual && (
          <main className="mx-auto w-full max-w-2xl">
            <article className="papyrus-card relative overflow-hidden rounded-2xl border-2 border-[#785034]/75 p-6 sm:p-10">
              <div
                className="pointer-events-none absolute inset-3 rounded-xl border border-[#785034]/35"
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#785034]/35 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#88000f]">
                      Correo Real • Polo Norte
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#5c3e28]">
                      Para:{" "}
                      <span className="font-bold text-[#3d2718]">
                        {postalActual.nombre}
                      </span>{" "}
                      ({postalActual.ciudad})
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden" aria-label="Cara de Papa Noel" role="img">
                    <SantaAvatar size={52} />
                  </div>
                </div>

                <p className="font-letter text-lg leading-relaxed text-[#3d2718] sm:text-xl">
                  {postalActual.respuesta}
                </p>

                <div className="mt-6 border-t border-[#785034]/25 pt-5">
                  {!audioUrl ? (
                    <button
                      type="button"
                      onClick={generarAudioCarta}
                      disabled={audioCargando}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-[#4E7D5B] bg-[#88000f] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#4E7D5B]/40 disabled:cursor-wait disabled:opacity-70"
                    >
                      <span aria-hidden="true">{audioCargando ? "⏳" : "🔊"}</span>
                      <span>{audioCargando ? "Preparando la voz..." : "Escuchar la carta"}</span>
                    </button>
                  ) : (
                    <audio
                      className="w-full"
                      controls
                      preload="metadata"
                      src={audioUrl}
                      aria-label="Audio de la respuesta de Papa Noel"
                    />
                  )}
                  {errorAudio && (
                    <p className="mt-2 text-sm font-medium text-[#88000f]" role="alert">
                      {errorAudio}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#785034]/35 pt-4">
                  <p className="text-xs font-medium text-[#785034]">
                    Matasellos del Polo Norte • {formatearFecha(postalActual.creadaEn)}
                  </p>
                  <div className="flex flex-col items-end text-right text-[#88000f]">
                    <p className="font-letter text-sm">Con cariño,</p>
                    <p className="font-imperial-script -rotate-6 text-4xl leading-none">Papa Noel</p>
                  </div>
                </div>
              </div>
            </article>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={volverAEscribir}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#4E7D5B] bg-[#88000f] px-8 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#4E7D5B]/40"
              >
                <span aria-hidden="true">✍️</span>
                <span>Escribir otra carta</span>
              </button>
            </div>
          </main>
        )}
      </div>

      {mostrarSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16202a]/75 px-4 py-5 backdrop-blur-sm">
          <section
            aria-labelledby="titulo-selector-personalidad"
            aria-modal="true"
            className="max-h-[calc(100dvh-2.5rem)] w-full max-w-5xl overflow-y-auto rounded-2xl border-2 border-[#785034]/45 bg-[#f3e4c8] px-4 py-5 text-[#3d2718] shadow-2xl sm:px-8 sm:py-7"
            role="dialog"
          >
            <h2
              id="titulo-selector-personalidad"
              className="text-center font-serif-festive text-xl font-bold leading-tight text-[#88000f] sm:text-2xl"
            >
              <span className="block">
                🚨 <strong>¡Alerta en el Polo Norte!</strong> 🚨
              </span>
              <span className="mx-auto mt-3 block max-w-3xl text-base font-medium leading-relaxed text-[#3d2718] sm:text-lg">
                Los elfos dicen que Papá Noel apretó un botón raro en su taller:
                un rato se cree una estrella de fútbol ⚽, al siguiente no para
                de cantar y bailar 🎶, después se la pasa hablando de dibujitos
                animados 📺 y a veces vuelve a ser el Papá Noel clásico de
                siempre 🎅.
                <strong className="mt-2 block">
                  ¿Con qué versión de Papá Noel quieres hablar hoy?
                </strong>
              </span>
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {PERSONALIDADES.map((personalidad) => {
                const seleccionada = personalidadSeleccionada === personalidad.id;

                return (
                  <button
                    key={personalidad.id}
                    type="button"
                    aria-pressed={seleccionada}
                    aria-label={`${personalidad.nombre}${seleccionada ? ", seleccionada" : ""}`}
                    onClick={() => setPersonalidadSeleccionada(personalidad.id)}
                    className={`group relative aspect-[3/4] overflow-hidden rounded-xl border-4 bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#88000f]/35 ${
                      seleccionada
                        ? "scale-[1.02] border-[#88000f] shadow-xl"
                        : "border-transparent"
                    }`}
                  >
                    <Image
                      src={personalidad.imagen}
                      alt={personalidad.nombre}
                      fill
                      sizes="(max-width: 639px) 44vw, (max-width: 1023px) 22vw, 220px"
                      className="object-cover"
                    />
                    {seleccionada && (
                      <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#88000f] text-lg font-bold text-white shadow-lg" aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                disabled={!personalidadSeleccionada}
                onClick={() => setMostrarSelector(false)}
                className="rounded-xl border-2 border-[#4E7D5B] bg-[#88000f] px-8 py-3 text-base font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#4E7D5B]/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {personalidadSeleccionada
                  ? `Continuar con ${PERSONALIDADES.find((item) => item.id === personalidadSeleccionada)?.nombre}`
                  : "Selecciona una personalidad"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
