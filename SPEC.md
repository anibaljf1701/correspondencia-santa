# La Correspondencia de Papa Noel — Especificación del Proyecto

## 1. Objetivo

**La Correspondencia de Papa Noel** es una aplicación web navideña donde una persona escribe una carta a Papa Noel y la entrega al Polo Norte. El proyecto presenta un flujo visual de tres pasos:

1. **Escritura:** el usuario completa su nombre, ciudad y carta.
2. **Entrega animada:** mientras se procesa la solicitud, Papa Noel cruza la pantalla en un trineo SVG mejorado.
3. **Respuesta:** se muestra una carta antigua tipo papiro con la respuesta generada por Papa Noel.

La aplicación está basada en Next.js y preparada para ejecutarse como contenedor independiente en Google Cloud Run.

---

## 2. Stack técnico

- **Framework:** Next.js 15.x con App Router.
- **Lenguaje:** TypeScript con `strict: true`.
- **UI:** React 19.x.
- **Estilos:** Tailwind CSS 4.x mediante `@tailwindcss/postcss`, más CSS global personalizado.
- **Animación:** SVG original mejorado con movimientos y destellos realizados en CSS.
- **Backend:** Route Handlers de Next.js en `src/app/api/carta/route.ts`.
- **Tipografía general:** Edu VIC WA NT Hand cargada con `next/font/google`.
- **Tipografía decorativa:** Imperial Script cargada con `next/font/google`.
- **Despliegue:** Next.js `output: "standalone"`, Docker multi-etapa con Node 20 Alpine y puerto 8080.
- **Datos:** almacenamiento temporal en memoria dentro del proceso del servidor.

---

## 3. Diseño visual

### Fondo

- `.winter-bg-layer` ocupa la pantalla completa y permanece fijada.
- Utiliza `/bg-winter.gif` con `background-size: cover` y `background-position: center`.
- Tiene un velo lineal azul oscuro semitransparente para mejorar el contraste.
- El color base del fondo es `#2f4653`.

### Paleta actual

| Uso | Colores principales |
|---|---|
| Fondo y texto oscuro | `#2f4653`, `#3d2718` |
| Marrones cálidos | `#785034`, `#5c3e28`, `#5c3b24` |
| Rojo Papa Noel / insignias / acción principal | `#88000f`, `#6e000c` |
| Verdes festivos | `#1F4A33`, `#4E7D5B` |
| Blancos y cremas | `#fdfaf5`, `#f5efe6`, `#f3e7d5`, `#fbf6ee`, `#f3e4c8` |
| Azul hielo | `#c1d2cf` |
| Estado de advertencia | `#ffd8d8` |

### Tipografía

- Edu VIC WA NT Hand es la fuente general de la interfaz y se carga como `--font-edu-vic` desde `src/app/layout.tsx`.
- Las palabras decorativas **Papa Noel** utilizan Imperial Script mediante `.font-imperial-script`.

### Elementos ilustrados

- La insignia superior `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- El sobre del formulario es verde (`#4E7D5B` y `#1F4A33`) sin fondo rojo ni borde circular.
- El sello del papiro muestra la cara verde de Papa Noel, con gorro verde y sin fondo rojo.
- La entrega animada utiliza el trineo SVG mejorado, dos renos con cuernos ramificados, cartas arrojadas, nieve, estrellas y nariz luminosa de Rodolfo.

### Carta tipo papiro

- La respuesta se presenta dentro de `.papyrus-card`.
- Tiene fondo crema `#f3e4c8`, texturas radiales y rayadas suaves, bordes quemados, doble marco interior y sombra elevada.
- La cabecera incluye `Correo Real • Polo Norte`, el destinatario y el retrato circular de Papa Noel.
- El pie muestra el matasellos con fecha/hora y la firma `Con cariño, Papa Noel`.

---

## 4. Funcionalidades

### Paso 1 — Escritura

- El encabezado muestra `Oficina Postal del Polo Norte` sobre fondo rojo y `La Correspondencia de Papa Noel`.
- El formulario está centrado en un recuadro semitransparente con borde claro y efecto de desenfoque.
- Campos obligatorios:
  - **Tu nombre:** máximo 80 caracteres.
  - **Tu ciudad:** máximo 80 caracteres.
  - **Tu carta para Papa Noel:** máximo 500 caracteres.
- El campo de carta muestra un contador `cantidad / 500` en tiempo real.
- La validación impide enviar campos vacíos o cartas que excedan 500 caracteres.
- El envío muestra `Enviar carta al Polo Norte`.
- El recuadro general del formulario, su separador y los campos nombre, ciudad y carta usan bordes verdes `#4E7D5B`.

### Paso 2 — Animación mejorada de entrega

- Al enviar una carta válida, la interfaz cambia inmediatamente al estado de animación.
- Se utiliza un trineo SVG con Papa Noel, saco de cartas y dos renos.
- Papa Noel y el trineo presentan un rebote suave durante el vuelo.
- Los renos mantienen una posición estable detrás y a la derecha del trineo durante el recorrido.
- Rodolfo mantiene una nariz roja con efecto luminoso.
- Catorce cartas se arrojan con tiempos, rotaciones y trayectorias distintos durante todo el recorrido.
- Ambos renos presentan cuernos ramificados de color crema.
- Se muestran partículas brillantes, una estela de nieve y estrellas animadas detrás del trineo.
- El recorrido completo dura 8 segundos y continúa junto al `POST /api/carta`.
- Presenta los mensajes `Los elfos entregaron tu carta...` y `Papa Noel ya está repartiendo las cartas`.
- El recuadro informativo se muestra fijo en la parte inferior para no quedar tapado por el trineo animado.
- La carta tiene bordes quemados y envejecidos mediante sombras internas y degradados radiales.
- El saco abierto, las cartas y la trayectoria de caída forman un reparto visible durante el vuelo.
- Los renos están posicionados a la derecha del trineo y por debajo de Papa Noel, sin superponerse a su cabeza.

### Paso 3 — Respuesta de Papa Noel

- Cuando finalizan la petición y la animación, se muestra la respuesta generada.
- La postal contiene nombre y ciudad del destinatario, respuesta prediseñada, fecha/hora localizada y retrato circular de Papa Noel.
- El cuerpo de la carta se limpia al mostrar la respuesta; nombre y ciudad permanecen disponibles.
- `Escribir otra carta` vuelve al formulario y elimina la postal actual.
- Los errores HTTP o de conexión regresan al formulario y muestran una alerta roja.

### Endpoints

#### `POST /api/carta`

- Recibe `nombre`, `ciudad` y `carta` como JSON.
- Elimina espacios al inicio y al final de los tres valores.
- Valida campos obligatorios y el límite de 500 caracteres.
- Devuelve `201` con `{ carta: CartaRegistro }` al guardar correctamente.
- Devuelve `400` con `{ error }` ante datos o JSON inválidos.

#### `GET /api/carta`

- Devuelve `{ cartas: CartaRegistro[] }`.
- Las cartas están ordenadas de la más nueva a la más antigua.
- El frontend actual no consulta este endpoint ni muestra cartas recientes.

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
- `carta`: texto original recortado con `trim()`.
- `respuesta`: texto generado por una plantilla de `src/lib/santa.ts`.
- `creadaEn`: fecha ISO generada al guardar.

Las referencias internas a `santa`, como nombres de archivos o variables técnicas, no modifican el nombre público de la aplicación.

---

## 6. Respuestas de Papa Noel

`generarRespuesta({ nombre, ciudad, carta })` selecciona una de cinco plantillas cálidas en español usando las longitudes de nombre, ciudad y carta:

```ts
const semilla = (nombre.length + ciudad.length + carta.length) % 5;
```

Las plantillas personalizan nombre y ciudad y pueden mencionar el taller de los elfos, Rodolfo, el trineo o la magia navideña.

---

## 7. Estructura de archivos

```text
correspondencia-santa/
├── Dockerfile
├── SPEC.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── public/
│   └── bg-winter.gif
└── src/
    ├── app/
    │   ├── api/carta/route.ts
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    └── lib/
        └── santa.ts
```

---

## 8. Almacenamiento

Las cartas se conservan en `globalThis.__cartasRecientes`:

- Máximo de 50 registros.
- Se añaden al inicio con `unshift()`.
- Los datos persisten durante la ejecución y evitan reinicios accidentales por HMR.
- Se pierden al reiniciar el servidor o cambiar de instancia.
- Cloud Run no garantiza compartir datos entre réplicas.

---

## 9. Cómo correr en local

Requisitos: Node.js 20+ y npm.

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

Otros comandos:

```bash
npm run build
npm run start
npx tsc --noEmit
```

---

## 10. Despliegue

`next.config.ts` configura `output: "standalone"`. El `Dockerfile` usa tres etapas: dependencias, compilación y ejecución. La imagen final usa un usuario no privilegiado y escucha en `0.0.0.0:8080`.

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

---

## 11. Decisiones tomadas

- **Tipografía general:** Edu VIC WA NT Hand se usa en toda la interfaz.
- **Tipografía decorativa:** Imperial Script se reserva para los nombres de Papa Noel.
- **Nombre público:** la aplicación usa `Papa Noel` en títulos, metadatos, formularios y respuestas visuales.
- **Fondo GIF con velo:** mantiene legibles el formulario y los encabezados.
- **Insignia roja:** `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- **Sobre verde sobre rojo:** combina `#88000f`, `#4E7D5B` y `#1F4A33`.
- **Retrato sin texto:** el sello de la postal representa la cara de Papa Noel sin incluir su nombre dentro del círculo.
- **Animación SVG mejorada:** no usa GIF externo y permite movimiento independiente de trineo, renos, cartas y destellos.
- **Flujo de tres estados:** reemplaza diseños anteriores de paneles.
- **Animación sincronizada:** la petición y una espera mínima de 8 segundos se completan en paralelo.
- **Postal como papiro:** usa una carta antigua con retrato de Papa Noel.
- **Respuestas deterministas:** no se usa IA todavía.
- **Validación duplicada:** cliente y servidor verifican campos vacíos y el límite de 500 caracteres.

---

## 12. Pendientes

- Conectar una IA real para generar respuestas más personales.
- Reemplazar el almacenamiento en memoria por Firestore, PostgreSQL, Redis u otra persistencia compartida.
- Añadir una interfaz visible para las cartas recientes.
- Incorporar rate limiting y moderación de contenido.
- Añadir pruebas unitarias para `generarRespuesta` y pruebas de integración para los endpoints.

---

## 13. Prueba visual de colores

- El título principal, el nombre Papa Noel y el subtítulo principal usan color blanco para conservar contraste sobre el fondo de invierno.
- Los mensajes de los elfos usan texto blanco sobre un fondo con degradado vertical rojo-verde.
- La insignia `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- El botón `Enviar carta al Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
