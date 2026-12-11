# La Correspondencia de Santa — Especificación del Proyecto

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web navideña en la que una persona escribe una carta a Santa Claus y la entrega al Polo Norte. El proyecto presenta un flujo visual de tres pasos:

1. **Escritura:** el usuario completa su nombre, ciudad y carta.
2. **Entrega animada:** mientras se procesa la solicitud, Santa cruza la pantalla en su trineo con dos renos y arroja cartas.
3. **Respuesta:** se muestra una carta antigua tipo papiro con la respuesta generada por Santa.

La aplicación está basada en Next.js y preparada para ejecutarse como contenedor independiente en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `15.x` (App Router)
- **Lenguaje:** TypeScript (`strict: true`)
- **UI:** React `19.x`
- **Estilos:** Tailwind CSS `4.x` mediante `@tailwindcss/postcss`, más estilos globales personalizados en `globals.css`
- **Backend:** Route Handlers de Next.js (`src/app/api/carta/route.ts`)
- **Despliegue:** Next.js `output: "standalone"`, Docker multi-etapa con Node `20-alpine` y Google Cloud Run en el puerto `8080`
- **Datos:** almacenamiento temporal en memoria dentro del proceso del servidor

---

## 3. Diseño visual

### Fondo

- El fondo ocupa toda la pantalla y está fijado mediante `.winter-bg-layer`.
- Utiliza el recurso animado `/bg-winter.gif` con `background-size: cover` y `background-position: center`.
- Sobre el GIF se aplica un velo lineal azul oscuro semitransparente para mejorar el contraste.
- El color base del fondo es `#2f4653`.

### Paleta actual

| Uso | Colores principales |
|---|---|
| Fondo y texto oscuro | `#2f4653`, `#3d2718` |
| Marrones cálidos | `#785034`, `#5c3e28`, `#5c3b24` |
| Rojo Santa / acción principal | `#88000f`, `#6e000c` |
| Blancos y cremas | `#fdfaf5`, `#f5efe6`, `#f3e7d5`, `#fbf6ee`, `#f3e4c8` |
| Azul hielo de acentos | `#c1d2cf` |
| Estado de advertencia | `#ffd8d8` |

### Tipografía

- La interfaz usa una pila de fuentes sans-serif del sistema.
- Los títulos y la carta usan `Georgia, Cambria, "Times New Roman", Times, serif` mediante `.font-serif-festive`.
- La aplicación mantiene las fuentes locales y no descarga fuentes externas durante el build.

### Carta tipo papiro

- La respuesta se presenta dentro de `.papyrus-card`.
- Tiene fondo crema `#f3e4c8`, texturas radiales y rayadas muy suaves, doble marco interior y una sombra elevada.
- La cabecera incluye `Correo Real • Polo Norte`, el destinatario y un sello circular de lacre rojo.
- El pie muestra el matasellos con fecha/hora y la firma `Con cariño, Santa Claus`.

---

## 4. Funcionalidades

### Paso 1 — Escritura

- El encabezado muestra la insignia `Oficina Postal del Polo Norte`, el título y una breve invitación.
- El formulario está centrado en un recuadro semitransparente con borde claro y efecto de desenfoque.
- Campos obligatorios:
  - **Tu nombre:** máximo 80 caracteres.
  - **Tu ciudad:** máximo 80 caracteres.
  - **Tu carta para Santa:** máximo 500 caracteres.
- El campo de carta muestra un contador `cantidad / 500` en tiempo real.
- La validación impide enviar campos vacíos o cartas que excedan 500 caracteres.
- El envío muestra una única acción principal: `Enviar carta al Polo Norte`.
- El flujo actual no incluye chips de sugerencias ni una sección visible de cartas recientes.

### Paso 2 — Entrega animada

- Al enviar una carta válida, la interfaz cambia inmediatamente al estado de animación.
- Se ejecuta una animación CSS de aproximadamente 3,4 segundos mientras continúa la petición `POST /api/carta`.
- El trineo SVG viaja de izquierda a derecha y contiene a Santa y su saco de cartas.
- La composición incluye dos renos: un reno trasero y Rodolfo, el delantero, con nariz roja.
- Tres iconos de cartas se arrojan desde el trineo con animaciones escalonadas.
- Se muestra el mensaje `Los elfos están entregando tu carta...` y `Santa va en camino en su trineo con su respuesta`.
- El formulario no se muestra durante este estado.

### Paso 3 — Respuesta de Santa

- Cuando finalizan tanto la petición como la animación mínima, se muestra la respuesta generada por Santa.
- La postal contiene:
  - Nombre y ciudad del destinatario.
  - Respuesta personalizada prediseñada.
  - Fecha/hora de creación en formato localizado para español.
  - Sello de lacre con copo de nieve y firma de Santa.
- Al confirmar la respuesta, el cuerpo de la carta se limpia; nombre y ciudad permanecen disponibles.
- El botón `Escribir otra carta` vuelve al primer paso y elimina la postal actual.
- Si ocurre un error HTTP o de conexión, el usuario vuelve al formulario y recibe un mensaje en una alerta roja.

### Endpoints

#### `POST /api/carta`

- Recibe `nombre`, `ciudad` y `carta` como JSON.
- Elimina espacios al inicio y al final de los tres valores.
- Valida nombre, ciudad y carta obligatorios.
- Limita la carta a 500 caracteres.
- Devuelve `201` con `{ carta: CartaRegistro }` al guardar correctamente.
- Devuelve `400` con `{ error }` si el JSON o los datos son inválidos.
- Devuelve `400` si el cuerpo no tiene el formato esperado.

#### `GET /api/carta`

- Devuelve las cartas almacenadas con:
  ```json
  { "cartas": CartaRegistro[] }
  ```
- Las cartas se mantienen ordenadas de la más nueva a la más antigua.
- El endpoint existe y conserva los registros en memoria, pero el frontend actual no realiza una consulta `GET` ni muestra una sección de cartas recientes.

---

## 5. Modelo de datos

```ts
interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}
```

- `id`: UUID generado con `crypto.randomUUID()`.
- `nombre` y `ciudad`: datos enviados por el usuario.
- `carta`: texto de la carta original recortado con `trim()`.
- `respuesta`: texto generado por una de las plantillas de `src/lib/santa.ts`.
- `creadaEn`: fecha ISO generada al guardar.

---

## 6. Respuestas de Santa

`generarRespuesta({ nombre, ciudad, carta })` selecciona una de cinco plantillas cálidas en español. La selección usa una semilla basada en las longitudes de nombre, ciudad y carta:

```ts
const semilla = (nombre.length + ciudad.length + carta.length) % 5;
```

Las plantillas personalizan el nombre y la ciudad y pueden mencionar el taller de los elfos, Rodolfo, el trineo o la magia navideña. Esta función está aislada para permitir reemplazarla en el futuro por una integración de IA sin modificar el contrato de la API ni el componente principal.

---

## 7. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore               # Excluye archivos innecesarios del contexto Docker
├── .gcloudignore               # Excluye archivos innecesarios al desplegar en Google Cloud
├── .gitignore                  # Ignora dependencias, builds y archivos locales
├── Dockerfile                  # Build multi-etapa, usuario nextjs y puerto 8080
├── SPEC.md                     # Especificación técnica y funcional
├── next-env.d.ts
├── next.config.ts              # output: "standalone"
├── package.json                # Dependencias y scripts npm
├── postcss.config.mjs          # Plugin @tailwindcss/postcss
├── tsconfig.json               # Configuración TypeScript y alias @/*
├── public/
│   └── bg-winter.gif           # Fondo animado de invierno
└── src/
    ├── app/
    │   ├── api/carta/route.ts  # Endpoints GET y POST
    │   ├── globals.css         # Fondo GIF, paleta, papiro y animaciones
    │   ├── layout.tsx          # Layout raíz y metadatos en español
    │   └── page.tsx            # Flujo actual de escritura, animación y respuesta
    └── lib/
        └── santa.ts            # Plantillas, UUID y almacenamiento temporal
```

---

## 8. Almacenamiento

Las cartas se conservan en un arreglo en memoria mediante:

```ts
globalThis.__cartasRecientes
```

- Máximo: 50 registros.
- Se añaden al inicio del arreglo con `unshift()`.
- Una copia del arreglo se devuelve al solicitar las cartas recientes.
- El estado persiste durante la ejecución y evita reinicios accidentales durante HMR en desarrollo.
- Los datos se pierden al reiniciar el servidor o al desplegar nuevas instancias.
- En Cloud Run no existe garantía de compartir datos entre réplicas.

---

## 9. Cómo correr en local

Requisitos: Node.js `20+` y npm.

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

Comandos disponibles:

```bash
npm run build
npm run start
npx tsc --noEmit
```

El proyecto también contiene el script `npm run lint`, aunque actualmente debe evaluarse según la configuración de ESLint del entorno.

---

## 10. Despliegue

`next.config.ts` configura `output: "standalone"`. El `Dockerfile` usa tres etapas:

1. `deps`: instala dependencias.
2. `builder`: ejecuta `npm run build`.
3. `runner`: ejecuta `.next/standalone` sobre `node:20-alpine` con usuario no privilegiado `nextjs`.

Variables y puerto del contenedor:

- `NODE_ENV=production`
- `PORT=8080`
- `HOSTNAME=0.0.0.0`

Comandos de despliegue:

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

Ejemplo para Cloud Run:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

---

## 11. Decisiones tomadas

- **Fondo GIF con velo:** se usa `/bg-winter.gif` y una capa semitransparente azul oscura para mantener legibles el formulario y los encabezados.
- **Flujo de tres estados:** `escribir`, `animacion` y `respuesta` reemplaza cualquier diseño previo de dos paneles.
- **Animación sincronizada:** la petición y una espera mínima de 3,4 segundos se realizan en paralelo, evitando que el usuario llegue a la respuesta antes de completar la entrega visual.
- **Postal como papiro:** la respuesta usa una carta antigua en lugar de una postal moderna con cabecera postal dividida.
- **Animación hecha con CSS y SVG:** no requiere recursos externos ni librerías adicionales de animación.
- **Respuestas deterministas:** no se usa IA todavía; la plantilla se elige según la longitud de los datos.
- **Validación duplicada:** cliente y servidor verifican campos vacíos y el límite de 500 caracteres.
- **Tipografías locales:** se evitan descargas externas de fuentes para simplificar builds y despliegues.

---

## 12. Pendientes

- Conectar una IA real para generar respuestas más personales a partir del contenido completo de la carta.
- Reemplazar el almacenamiento en memoria por Firestore, PostgreSQL, Redis u otra persistencia compartida.
- Añadir una interfaz visible para las cartas recientes si se quiere utilizar el `GET /api/carta` existente.
- Incorporar rate limiting, moderación de contenido y protección contra abuso.
- Añadir pruebas unitarias para `generarRespuesta` y pruebas de integración para ambos endpoints.
- Reconfigurar o ampliar el linting del proyecto según las reglas de Next.js y ESLint vigentes.
