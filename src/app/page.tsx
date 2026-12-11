"use client";

import { CSSProperties, FormEvent, useEffect, useState } from "react";

const MAX_CARTA_LENGTH = 500;

interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

interface CopoNieve {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  desktopOnly?: boolean;
}

const COPOS_NIEVE: CopoNieve[] = [
  { left: "4%", size: 6, duration: "13s", delay: "-2s", opacity: 0.6, drift: "16px" },
  { left: "12%", size: 4, duration: "16s", delay: "-7s", opacity: 0.45, drift: "-12px", desktopOnly: true },
  { left: "19%", size: 7, duration: "11s", delay: "-4s", opacity: 0.65, drift: "20px" },
  { left: "27%", size: 5, duration: "15s", delay: "-10s", opacity: 0.5, drift: "-18px", desktopOnly: true },
  { left: "34%", size: 6, duration: "12s", delay: "-1s", opacity: 0.55, drift: "14px" },
  { left: "42%", size: 4, duration: "17s", delay: "-6s", opacity: 0.4, drift: "-10px", desktopOnly: true },
  { left: "49%", size: 7, duration: "14s", delay: "-9s", opacity: 0.6, drift: "22px" },
  { left: "56%", size: 5, duration: "13s", delay: "-3s", opacity: 0.5, drift: "-16px", desktopOnly: true },
  { left: "63%", size: 6, duration: "15s", delay: "-8s", opacity: 0.6, drift: "15px" },
  { left: "70%", size: 4, duration: "18s", delay: "-5s", opacity: 0.45, drift: "-14px", desktopOnly: true },
  { left: "76%", size: 7, duration: "12s", delay: "-11s", opacity: 0.65, drift: "18px" },
  { left: "82%", size: 5, duration: "16s", delay: "-4s", opacity: 0.5, drift: "-20px", desktopOnly: true },
  { left: "88%", size: 6, duration: "13s", delay: "-7s", opacity: 0.55, drift: "12px" },
  { left: "93%", size: 4, duration: "15s", delay: "-2s", opacity: 0.45, drift: "-15px", desktopOnly: true },
  { left: "96%", size: 6, duration: "14s", delay: "-9s", opacity: 0.6, drift: "10px" },
  { left: "8%", size: 5, duration: "17s", delay: "-12s", opacity: 0.45, drift: "14px", desktopOnly: true },
];

const SUGERENCIAS_RAPIDAS = [
  "Este año me esforcé mucho y deseo alegría y salud para toda mi familia.",
  "¡Hola Santa! Mándale un abrazo a Rodolfo y a todos los elfos del taller.",
  "Mi deseo navideño es compartir momentos inolvidables con las personas que quiero.",
  "Me gustaría recibir una sorpresa especial bajo el árbol esta Nochebuena.",
];

type TabActiva = "postal" | "recientes";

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

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);

  async function cargarCartasRecientes() {
    try {
      const res = await fetch("/api/carta", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRegistro[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial para no bloquear la escritura
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    void cargarCartasRecientes();
  }, []);

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      if (!base) return texto;
      const combinado = `${base} ${texto}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa antes de enviar."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "No pudimos entregar tu carta al Polo Norte. Intenta de nuevo."
        );
        return;
      }

      setPostalActual(data.carta);
      setCartasRecientes((prev) => [data.carta!, ...prev]);
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Por favor intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <div className="aged-paper-bg relative min-h-screen overflow-x-hidden text-[#241811]">
      {/* Capa de nieve sutil en el fondo (acelerada por GPU, sin bloquear lectura) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {COPOS_NIEVE.map((copo, idx) => {
          const style: CSSProperties = {
            left: copo.left,
            width: `${copo.size}px`,
            height: `${copo.size}px`,
            opacity: copo.opacity,
            animationDuration: copo.duration,
            animationDelay: copo.delay,
            ["--snow-drift" as string]: copo.drift,
          };
          return (
            <span
              key={idx}
              style={style}
              className={`snowflake ${copo.desktopOnly ? "hidden sm:block" : ""}`}
            />
          );
        })}
      </div>

      {/* Franja superior decorativa */}
      <div
        className="postal-stripe-border relative z-10 h-2.5 w-full"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado */}
        <header className="mb-8 text-center lg:mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b8862d]/60 bg-[#faf3e4] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#6e1318] shadow-xs">
            <span className="text-[#b8862d]" aria-hidden="true">
              ✦
            </span>
            Oficina Postal del Polo Norte
            <span className="text-[#b8862d]" aria-hidden="true">
              ✦
            </span>
          </div>
          <h1 className="font-serif-festive text-3xl font-bold tracking-tight text-[#581014] sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#3b281c] sm:text-lg">
            Escribe tu carta navideña sobre papel del Polo Norte, envíala en el
            próximo trineo y recibe una postal firmada por Santa Claus.
          </p>
        </header>

        {/* Diseño en dos paneles */}
        <main className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border border-[#c7a976] bg-[#faf3e4] p-6 shadow-md sm:p-8 lg:col-span-6"
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#dcc49c] pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-serif-festive text-2xl font-bold text-[#6e1318]"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-1 text-sm text-[#4a3426]">
                  Completa los tres campos para enviarla en el próximo trineo.
                </p>
              </div>
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#b8862d]/50 bg-[#f2e4c9] text-xl"
                aria-hidden="true"
              >
                ✉️
              </span>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 block text-sm font-semibold text-[#241811]"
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
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#c7a976] bg-[#fffcf5] px-4 py-2.5 text-base text-[#1f140e] placeholder:text-[#7c6652] focus:border-[#6e1318] focus:outline-none focus:ring-2 focus:ring-[#6e1318]/25 disabled:bg-[#efe4cf]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 block text-sm font-semibold text-[#241811]"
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
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#c7a976] bg-[#fffcf5] px-4 py-2.5 text-base text-[#1f140e] placeholder:text-[#7c6652] focus:border-[#6e1318] focus:outline-none focus:ring-2 focus:ring-[#6e1318]/25 disabled:bg-[#efe4cf]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#241811]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      caracteresRestantes < 40
                        ? "text-[#8a5a0a]"
                        : "text-[#574131]"
                    }`}
                  >
                    {carta.length} / {MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  required
                  maxLength={MAX_CARTA_LENGTH}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Querido Santa, este año quiero contarte..."
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#c7a976] bg-[#fffcf5] px-4 py-3 text-base leading-relaxed text-[#1f140e] placeholder:text-[#7c6652] focus:border-[#6e1318] focus:outline-none focus:ring-2 focus:ring-[#6e1318]/25 disabled:bg-[#efe4cf]"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#143d2b]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={enviando}
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-[#143d2b]/30 bg-[#e8f0eb] px-3 py-1.5 text-left text-xs font-medium text-[#103223] transition hover:border-[#143d2b] hover:bg-[#d7e6dc] focus:outline-none focus:ring-2 focus:ring-[#143d2b]/35 disabled:opacity-50"
                    >
                      + {sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#6e1318]/40 bg-[#f9e5e5] px-4 py-3 text-sm font-semibold text-[#581014]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b8862d]/60 bg-[#6e1318] px-6 py-3.5 text-base font-bold text-[#fffaf0] shadow-sm transition hover:bg-[#581014] focus:outline-none focus:ring-4 focus:ring-[#b8862d]/40 disabled:cursor-not-allowed disabled:bg-[#6e1318]/75"
              >
                {enviando ? (
                  <>
                    <span
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#fffaf0] border-t-transparent"
                      aria-hidden="true"
                    />
                    <span>Los elfos están entregando tu carta...</span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛷</span>
                    <span>Enviar carta al Polo Norte</span>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="rounded-2xl border border-[#c7a976] bg-[#faf3e4] p-6 shadow-md sm:p-8 lg:col-span-6"
          >
            <div className="mb-5 flex flex-col gap-4 border-b border-[#dcc49c] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="titulo-buzon"
                  className="font-serif-festive text-2xl font-bold text-[#143d2b]"
                >
                  Buzón Postal Navideño
                </h2>
                <p className="mt-1 text-sm text-[#4a3426]">
                  Revisa tu postal o lee las cartas enviadas recientemente.
                </p>
              </div>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Opciones del buzón"
                className="inline-flex rounded-xl border border-[#c7a976]/70 bg-[#efe2ca] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "bg-[#6e1318] text-[#fffaf0] shadow-xs"
                      : "text-[#3b281c] hover:text-[#1f140e]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "bg-[#143d2b] text-[#fffaf0] shadow-xs"
                      : "text-[#3b281c] hover:text-[#1f140e]"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {tabActiva === "postal" && (
              <div>
                {enviando ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#b8862d] bg-[#f4e8d2] p-8 text-center">
                    <div className="mb-4 text-4xl animate-bounce" aria-hidden="true">
                      🧝‍♂️📬
                    </div>
                    <p className="font-serif-festive text-xl font-bold text-[#6e1318]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#4a3426]">
                      Volando sobre nubes de nieve rumbo al escritorio de Santa Claus.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="overflow-hidden rounded-xl border border-[#b8862d]/80 bg-[#fffaf0] shadow-sm">
                    <div className="postal-stripe-border h-2.5 w-full" aria-hidden="true" />
                    <div className="p-5 sm:p-6">
                      {/* Cabecera de postal */}
                      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#dcc49c] pb-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-[#8a6116]">
                            Correo Aéreo • Polo Norte
                          </p>
                          <p className="mt-1 text-sm text-[#3b281c]">
                            Para:{" "}
                            <span className="font-bold text-[#1f140e]">
                              {postalActual.nombre}
                            </span>{" "}
                            ({postalActual.ciudad})
                          </p>
                        </div>

                        {/* Sello postal */}
                        <div className="flex h-16 w-16 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#b8862d] bg-[#f8eedb] text-center shadow-2xs">
                          <span className="text-lg leading-none" aria-hidden="true">
                            🎄
                          </span>
                          <span className="mt-1 text-[10px] font-bold uppercase leading-tight text-[#6e1318]">
                            Polo
                            <br />
                            Norte
                          </span>
                        </div>
                      </div>

                      {/* Cuerpo de la respuesta */}
                      <p className="font-serif-festive text-base leading-relaxed text-[#241811] sm:text-lg">
                        {postalActual.respuesta}
                      </p>

                      {/* Firma */}
                      <div className="mt-6 flex items-end justify-between border-t border-[#dcc49c] pt-4">
                        <p className="text-xs font-medium text-[#574131]">
                          Matasellos: {formatearFecha(postalActual.creadaEn)}
                        </p>
                        <p className="font-serif-festive text-lg font-bold italic text-[#6e1318]">
                          Con cariño, Santa Claus
                        </p>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c7a976] bg-[#f4e8d2]/80 p-8 text-center">
                    <span className="mb-3 text-4xl" aria-hidden="true">
                      📮
                    </span>
                    <h3 className="font-serif-festive text-xl font-bold text-[#241811]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4a3426]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <span className="font-semibold text-[#6e1318]">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </span>{" "}
                      para recibir la respuesta de Santa.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {tabActiva === "recientes" && (
              <div className="space-y-3">
                {cargandoRecientes ? (
                  <p className="py-12 text-center text-sm text-[#4a3426]">
                    Revisando el buzón del Polo Norte...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c7a976] bg-[#f4e8d2]/80 p-8 text-center">
                    <span className="mb-2 text-3xl" aria-hidden="true">
                      🕯️
                    </span>
                    <p className="font-semibold text-[#241811]">
                      Aún no hay cartas en el buzón
                    </p>
                    <p className="mt-1 text-sm text-[#4a3426]">
                      ¡Sé la primera persona en enviarle una carta a Santa!
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#c7a976] bg-[#fffaf0] p-4 transition hover:border-[#b8862d]"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#581014]">
                              {item.nombre}
                            </span>
                            <span className="rounded-full border border-[#143d2b]/25 bg-[#e8f0eb] px-2.5 py-0.5 text-xs font-semibold text-[#143d2b]">
                              {item.ciudad}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-[#574131]">
                            {formatearFecha(item.creadaEn)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#2d1f16]">
                          &ldquo;{item.carta}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setPostalActual(item);
                            setTabActiva("postal");
                          }}
                          className="mt-2.5 text-xs font-bold text-[#8a6116] hover:text-[#6e1318] hover:underline"
                        >
                          Ver postal de respuesta →
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
