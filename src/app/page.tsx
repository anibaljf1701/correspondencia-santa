"use client";

import { FormEvent, useState } from "react";

const MAX_CARTA_LENGTH = 500;
const ANIMACION_DURACION_MS = 3400;

interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

type PasoFlujo = "escribir" | "animacion" | "respuesta";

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
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);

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
          }),
        }),
        esperar(ANIMACION_DURACION_MS),
      ]);

      const data = (await res.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "No pudimos entregar tu carta al Polo Norte. Intenta de nuevo."
        );
        setPaso("escribir");
        return;
      }

      setPostalActual(data.carta);
      setCarta("");
      setPaso("respuesta");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Por favor intenta nuevamente."
      );
      setPaso("escribir");
    }
  }

  function volverAEscribir() {
    setError(null);
    setPostalActual(null);
    setPaso("escribir");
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
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#f5efe6]/45 bg-[#88000f] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#fdfaf5] shadow-md">
            <span className="text-[#c1d2cf]" aria-hidden="true">
              ❄
            </span>
            Oficina Postal del Polo Norte
            <span className="text-[#c1d2cf]" aria-hidden="true">
              ❄
            </span>
          </div>
          <h1 className="font-serif-festive text-3xl font-bold tracking-tight text-[#fdfaf5] drop-shadow-sm sm:text-4xl lg:text-5xl">
            La Correspondencia de{" "}
            <span className="font-imperial-script text-4xl sm:text-5xl lg:text-6xl">
              Papa Noel
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base font-medium text-[#f5efe6] sm:text-lg">
            Escribe tu carta para Papa Noel y envíala en el próximo trineo rumbo al
            Polo Norte.
          </p>
        </header>

        {/* PASO 1: Recuadro centrado transparente con campos visibles */}
        {paso === "escribir" && (
          <main className="mx-auto w-full max-w-2xl">
            <section
              aria-labelledby="titulo-formulario"
              className="rounded-2xl border border-[#f5efe6]/45 bg-[#3d2718]/20 p-6 shadow-xl backdrop-blur-xs sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-[#f5efe6]/30 pb-4">
                <div>
                  <h2
                    id="titulo-formulario"
                    className="font-serif-festive text-2xl font-bold text-[#fdfaf5]"
                  >
                    Escribe tu carta
                  </h2>
                  <p className="mt-1 text-sm text-[#f3e7d5]">
                    Completa los tres campos para enviarla al Polo Norte.
                  </p>
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#f5efe6]/45 bg-[#88000f] shadow-md"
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
                      className="mb-1.5 block text-sm font-bold text-[#fdfaf5]"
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
                      className="w-full rounded-xl border-2 border-[#785034]/75 bg-[#fbf6ee]/95 px-4 py-2.5 text-base text-[#3d2718] placeholder:text-[#785034]/65 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ciudad"
                      className="mb-1.5 block text-sm font-bold text-[#fdfaf5]"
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
                      className="w-full rounded-xl border-2 border-[#785034]/75 bg-[#fbf6ee]/95 px-4 py-2.5 text-base text-[#3d2718] placeholder:text-[#785034]/65 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/30"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="carta"
                      className="block text-sm font-bold text-[#fdfaf5]"
                    >
                      Tu carta para <span className="font-imperial-script text-lg">Papa Noel</span>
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
                    className="w-full resize-y rounded-xl border-2 border-[#785034]/75 bg-[#fbf6ee]/95 px-4 py-3 text-base leading-relaxed text-[#3d2718] placeholder:text-[#785034]/65 shadow-xs focus:border-[#88000f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#88000f]/30"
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#f5efe6]/40 bg-[#88000f] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#f5efe6]/40"
                >
                  <span aria-hidden="true">🛷</span>
                  <span>Enviar carta al Polo Norte</span>
                </button>
              </form>
            </section>
          </main>
        )}

        {/* PASO 2: Animación de Papa Noel en trineo con 2 renos arrojando cartas */}
        {paso === "animacion" && (
          <main className="relative mx-auto flex min-h-[340px] w-full flex-col items-center justify-center">
            <div className="pointer-events-none fixed inset-x-0 top-1/2 z-30 -translate-y-1/2 overflow-hidden py-24">
              <div className="santa-sleigh-track relative inline-flex items-end">
                {/* Cartas arrojadas desde el trineo */}
                <div className="relative mr-2 h-24 w-20" aria-hidden="true">
                  <span
                    className="dropped-letter absolute right-1 top-6 text-2xl"
                    style={{ animationDelay: "0s" }}
                  >
                    ✉️
                  </span>
                  <span
                    className="dropped-letter absolute right-6 top-10 text-xl"
                    style={{ animationDelay: "0.45s" }}
                  >
                    💌
                  </span>
                  <span
                    className="dropped-letter absolute right-3 top-14 text-2xl"
                    style={{ animationDelay: "0.9s" }}
                  >
                    ✉️
                  </span>
                </div>

                {/* SVG: Trineo de Papa Noel + 2 renos */}
                <svg
                  width="320"
                  height="110"
                  viewBox="0 0 320 110"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Papa Noel volando en su trineo con dos renos"
                  className="drop-shadow-lg"
                >
                  {/* Patines del trineo */}
                  <path
                    d="M18 86 H112 C122 86 126 78 122 72"
                    stroke="#f3e4c8"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path d="M35 86 V74 M90 86 V74" stroke="#f3e4c8" strokeWidth="3.5" />

                  {/* Cuerpo del trineo */}
                  <path
                    d="M20 52 C20 72 34 76 55 76 H98 C108 76 114 66 112 52 H84 L76 60 H42 L32 48 Z"
                    fill="#88000f"
                    stroke="#f3e4c8"
                    strokeWidth="2"
                  />

                  {/* Saco de cartas */}
                  <ellipse cx="44" cy="48" rx="14" ry="12" fill="#785034" />

                  {/* Papa Noel */}
                  <circle cx="72" cy="44" r="11" fill="#88000f" />
                  {/* Cabeza y barba */}
                  <circle cx="72" cy="30" r="7.5" fill="#fde2c8" />
                  <path d="M65 32 Q72 42 79 32 Z" fill="#ffffff" />
                  {/* Gorro */}
                  <path d="M64 27 L72 15 L80 27 Z" fill="#88000f" />
                  <circle cx="72" cy="14" r="3" fill="#ffffff" />

                  {/* Riendas */}
                  <path
                    d="M84 48 Q135 56 178 52 M84 48 Q175 62 248 52"
                    stroke="#f3e4c8"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />

                  {/* Reno 1 (trasero) */}
                  <g transform="translate(155, 36)">
                    <ellipse cx="24" cy="24" rx="16" ry="9" fill="#785034" />
                    <path d="M12 30 L8 46 M18 31 L16 46 M30 31 L34 46 M36 30 L42 46" stroke="#5c3b24" strokeWidth="3" strokeLinecap="round" />
                    <path d="M34 20 L42 10 L48 12 L44 22 Z" fill="#785034" />
                    <path d="M40 10 L38 2 M40 6 L44 3 M44 10 L48 2" stroke="#f3e4c8" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="48" cy="12" r="2.2" fill="#3d2718" />
                  </g>

                  {/* Reno 2 (delantero - Rodolfo) */}
                  <g transform="translate(226, 32)">
                    <ellipse cx="24" cy="24" rx="16" ry="9" fill="#785034" />
                    <path d="M12 30 L8 46 M18 31 L16 46 M30 31 L34 46 M36 30 L42 46" stroke="#5c3b24" strokeWidth="3" strokeLinecap="round" />
                    <path d="M34 20 L42 10 L48 12 L44 22 Z" fill="#785034" />
                    <path d="M40 10 L38 2 M40 6 L44 3 M44 10 L48 2" stroke="#f3e4c8" strokeWidth="2" strokeLinecap="round" />
                    {/* Nariz roja de Rodolfo */}
                    <circle cx="49" cy="12" r="3" fill="#88000f" />
                  </g>
                </svg>
              </div>
            </div>

            <div className="rounded-2xl border border-[#f5efe6]/40 bg-[#3d2718]/30 px-6 py-4 text-center backdrop-blur-xs">
              <p className="font-serif-festive text-xl font-bold text-[#fdfaf5]">
                Los elfos están entregando tu carta...
              </p>
              <p className="mt-1 text-sm text-[#f3e7d5]">
                <span className="font-imperial-script text-xl">Papa Noel</span> va en camino en su trineo con su respuesta.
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

                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-[#6e000c] bg-[#88000f] shadow-md" aria-label="Cara de Papa Noel" role="img">
                    <svg
                      width="52"
                      height="52"
                      viewBox="0 0 52 52"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="26" cy="26" r="25" fill="#88000f" stroke="#f3e4c8" strokeWidth="1.5" />
                      <path d="M13 20C14 9 20 5 26 5C33 5 38 10 39 20H13Z" fill="#88000f" stroke="#fdfaf5" strokeWidth="1.5" />
                      <circle cx="39" cy="8" r="4" fill="#fdfaf5" />
                      <path d="M12 19C15 16 37 16 40 19V23C34 21 18 21 12 23V19Z" fill="#fdfaf5" />
                      <circle cx="26" cy="27" r="10" fill="#f3d2bd" />
                      <circle cx="22" cy="25" r="1.2" fill="#3d2718" />
                      <circle cx="30" cy="25" r="1.2" fill="#3d2718" />
                      <circle cx="26" cy="29" r="2.2" fill="#88000f" opacity="0.7" />
                      <path d="M16 31C17 42 22 45 26 45C30 45 35 42 36 31C33 35 29 36 26 36C23 36 19 35 16 31Z" fill="#fdfaf5" />
                      <path d="M23 31C24 32 28 32 29 31C28 34 24 34 23 31Z" fill="#785034" />
                    </svg>
                  </div>
                </div>

                <p className="font-serif-festive text-lg leading-relaxed text-[#3d2718] sm:text-xl">
                  {postalActual.respuesta}
                </p>

                <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#785034]/35 pt-4">
                  <p className="text-xs font-medium text-[#785034]">
                    Matasellos del Polo Norte • {formatearFecha(postalActual.creadaEn)}
                  </p>
                  <p className="font-serif-festive text-xl font-bold italic text-[#88000f]">
                    Con cariño, <span className="font-imperial-script text-3xl">Papa Noel</span>
                  </p>
                </div>
              </div>
            </article>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={volverAEscribir}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f5efe6]/45 bg-[#88000f] px-8 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#6e000c] focus:outline-none focus:ring-4 focus:ring-[#f5efe6]/40"
              >
                <span aria-hidden="true">✍️</span>
                <span>Escribir otra carta</span>
              </button>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
