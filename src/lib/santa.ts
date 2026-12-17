import "server-only";

export { guardarCarta, obtenerCartasRecientes } from "@/lib/firestore";
export type { CartaRegistro, Personalidad } from "@/lib/firestore";

export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
export const MAX_CARTA_LENGTH = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS_RESPUESTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}, muchas gracias por escribirme esta hermosa carta. Aquí en el Polo Norte, los elfos la leyeron con una sonrisa enorme junto a la chimenea antes de volver a envolver regalos. Ya marqué ${ciudad} en nuestro mapa estelar para que Rodolfo ilumine el camino de mi trineo en Nochebuena. ¡Sigue contagiando alegría y espíritu navideño!`,

  ({ nombre, ciudad }) =>
    `¡Saludos nevados hasta ${ciudad}, ${nombre}! Acabo de recibir tu carta en mi escritorio y quiero agradecerte de corazón por tus palabras. Mis elfos carpinteros y yo brindamos con chocolate caliente por ti mientras revisamos la lista de deseos. Rodolfo ya está afinando su nariz roja y el trineo está casi listo para volar sobre ${ciudad}. ¡Te deseo una Navidad llena de magia!`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Qué alegría leerte desde ${ciudad}, ${nombre}. Muchas gracias por tomarte el tiempo de enviarme tu carta hasta el Polo Norte. Los elfos se encargaron de archivarla en el buzón dorado y me pidieron que te mande un abrazo enorme. En cuanto carguemos el trineo, Rodolfo nos guiará directo hacia los tejados de ${ciudad}. ¡Nunca dejes de creer en la magia de la Navidad!`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} en ${ciudad}: ¡muchas gracias por tu linda carta! Llegó justo cuando los elfos terminaban de pulir los cascabeles del trineo y nos llenó el taller de entusiasmo. Rodolfo levantó las orejas al escuchar el nombre de ${ciudad} en la ruta de este año. Guarda un poco de ilusión bajo el árbol, que pronto estaremos surcando tu cielo.`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad anticipada, ${nombre}! Desde el corazón nevado del Polo Norte te agradezco muchísimo por tu carta enviada desde ${ciudad}. Los elfos ya están trabajando a toda marcha en el taller, y Rodolfo practica sus mejores vuelos nocturnos para que el trineo llegue puntual a ${ciudad}. ¡Que la paz, el cariño y la alegría iluminen tu hogar!`,
];

/**
 * Genera una respuesta cálida y festiva de Papa Noel.
 * Diseñada para poder reemplazarse fácilmente en el futuro por una llamada a un modelo de IA.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const semilla = (nombre.length + ciudad.length + carta.length) % PLANTILLAS_RESPUESTA.length;
  const indice = Math.abs(semilla);
  const plantilla = PLANTILLAS_RESPUESTA[indice] ?? PLANTILLAS_RESPUESTA[0];
  return plantilla({ nombre, ciudad, carta });
}
