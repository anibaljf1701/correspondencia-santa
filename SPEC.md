# La Correspondencia de Papa Noel — Especificación del Proyecto

## 1. Objetivo

**La Correspondencia de Papa Noel** es una aplicación web navideña donde una persona escribe una carta a Papa Noel y la entrega al Polo Norte. El proyecto presenta un selector de personalidad previo y un flujo visual de tres pasos:

1. **Elección de personalidad:** el usuario selecciona una de cuatro tarjetas ilustradas.
2. **Escritura:** el usuario completa su nombre, ciudad y carta.
3. **Entrega animada:** mientras se procesa la solicitud, Papa Noel cruza la pantalla en un trineo SVG mejorado.
4. **Respuesta:** se muestra una carta antigua tipo papiro con la respuesta generada por Papa Noel y la opción de escucharla.

La aplicación está basada en Next.js y preparada para ejecutarse como contenedor independiente en Google Cloud Run.

---

## 2. Stack técnico

- **Framework:** Next.js 15.x con App Router.
- **Lenguaje:** TypeScript con `strict: true`.
- **UI:** React 19.x.
- **Estilos:** Tailwind CSS 4.x mediante `@tailwindcss/postcss`, más CSS global personalizado.
- **Animación:** SVG original mejorado con movimientos y destellos realizados en CSS.
- **Backend:** Route Handlers de Next.js en `src/app/api/carta/route.ts` y `src/app/api/audio/route.ts`.
- **Respuestas:** Gemini en Vertex AI mediante `@google/genai`.
- **Síntesis de voz:** Gemini-TTS mediante `@google-cloud/text-to-speech`.
- **Tipografía de títulos:** Fredoka 500 cargada con `next/font/google`.
- **Tipografía de interfaz y cartas:** Nunito Sans 500; campos y texto de carta en cursiva.
- **Tipografía de firma:** Imperial Script, reservada exclusivamente para `Papa Noel` en la firma.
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

- Fredoka 500 se usa en el título principal y en la insignia `Oficina Postal del Polo Norte`.
- Nunito Sans 500 se usa en la interfaz; inputs, textarea y cuerpo de la carta usan Nunito Sans 500 italic.
- Imperial Script se usa únicamente en la firma `Papa Noel` de la postal.

### Elementos ilustrados

- La insignia superior `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- Los cuatro selectores iniciales son tarjetas con los pósteres de fútbol, música y danza, dibujos animados y Santa tradicional.
- El borde verde se conserva en la insignia superior y los botones rojos; campos y paneles del formulario no tienen bordes verdes.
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

- Antes del formulario se muestra un selector modal con cuatro tarjetas: `futbol`, `musico`, `dibujos` y `tradicional`. Es obligatorio escoger una para continuar.
- El encabezado muestra `Oficina Postal del Polo Norte` sobre fondo rojo y `La Correspondencia de Papa Noel`.
- El formulario está centrado en un recuadro semitransparente sin borde verde y con efecto de desenfoque.
- Campos obligatorios:
  - **Tu nombre:** máximo 80 caracteres.
  - **Tu ciudad:** máximo 80 caracteres.
  - **Tu carta para Papa Noel:** máximo 500 caracteres.
- El campo de carta muestra un contador `cantidad / 500` en tiempo real.
- La validación impide enviar campos vacíos o cartas que excedan 500 caracteres.
- El envío muestra `Enviar carta al Polo Norte`.
- Los campos usan borde claro y foco rojo; el botón principal conserva el borde verde.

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
- La postal contiene nombre y ciudad del destinatario, respuesta generada por Gemini, fecha/hora localizada y retrato circular de Papa Noel.
- El cuerpo de la carta se limpia al mostrar la respuesta; nombre y ciudad permanecen disponibles.
- `Escribir otra carta` elimina la postal y vuelve al selector inicial; la personalidad se limpia, mientras nombre y ciudad se conservan.
- La postal incluye `Escuchar la carta`. La síntesis se solicita solo al pulsar el botón y ofrece controles nativos de reproducción.
- Las cuatro personalidades comparten la misma voz masculina Gemini-TTS: Charon en `es-US`, con un prompt de voz mayor, afectuosa y pausada. La selección afecta el texto de respuesta, no la narración.
- Los errores HTTP o de conexión regresan al formulario y muestran una alerta roja.

### Endpoints

#### `POST /api/carta`

- Recibe `nombre`, `ciudad`, `carta` y `personalidad` como JSON. `personalidad` acepta `futbol`, `musico`, `dibujos` o `tradicional`; si se omite o no coincide, se usa `tradicional`.
- Elimina espacios al inicio y al final de los tres valores.
- Valida campos obligatorios, 80 caracteres como máximo para `nombre` y `ciudad`, y 500 para `carta`.
- Genera la respuesta con Gemini en Vertex AI usando un prompt específico para la personalidad elegida.
- Devuelve `201` con `{ respuesta: string }` solamente después de confirmar la escritura en Firestore.
- No devuelve el documento completo ni datos personales adicionales al navegador.
- Devuelve `400` con `{ error }` ante datos o JSON inválidos.
- Devuelve `502` si falla la generación de la respuesta.
- Devuelve `503` si Firestore no está disponible temporalmente y `500` ante otros errores inesperados de escritura.

#### `POST /api/audio`

- Recibe `{ text, personalidad }` como JSON; valida las cuatro personalidades y hasta 4000 caracteres.
- Genera un MP3 bajo demanda con `gemini-2.5-flash-tts`, voz masculina `Charon` y locale `es-US`.
- Usa el mismo prompt de estilo de abuelo pausado y acento rioplatense suave para cualquier personalidad.
- Devuelve audio binario con `Content-Type: audio/mpeg`, `400` para entrada inválida y `502` si falla la síntesis.

#### Consulta de cartas

- No existe un handler público `GET /api/carta` porque las cartas contienen información personal.
- Las consultas recientes permanecen disponibles únicamente en la capa interna del servidor y están limitadas a un máximo de 50 resultados.
- Una futura interfaz administrativa deberá implementar autenticación y autorización antes de exponer cartas.

---

## 5. Modelo de datos

```ts
interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  personalidad: "futbol" | "musico" | "dibujos" | "tradicional";
  creadaEn: string;
  expiraEn: string;
}
```

- `id`: UUID generado con `crypto.randomUUID()`.
- `nombre` y `ciudad`: datos enviados por el usuario.
- `carta`: texto original recortado con `trim()`.
- `respuesta`: texto generado por Gemini en Vertex AI.
- `personalidad`: variante seleccionada por el usuario.
- `creadaEn`: timestamp ISO normalizado desde Firestore; el documento utiliza `FieldValue.serverTimestamp()`.
- `expiraEn`: timestamp ISO de expiración; se calcula desde el final del día de envío y conserva la carta durante siete días completos.

Las referencias internas a `santa`, como nombres de archivos o variables técnicas, no modifican el nombre público de la aplicación.

---

## 6. Respuestas de Papa Noel

La respuesta escrita se genera con `gemini-3.8-flash` en Vertex AI. Cada personalidad tiene su propio prompt infantil: tradicional, música y danza, fútbol o dibujos animados. Todos los prompts prohíben prometer que Santa llevará, entregará o regalará lo pedido; puede reconocer el deseo sin confirmar que el niño lo recibirá.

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
│   ├── bg-winter.gif
│   ├── papa-noel-dibujos.jpg
│   ├── papa-noel-futbol.jpg
│   ├── papa-noel-musica.jpg
│   └── papa-noel-tradicional.jpg
└── src/
    ├── app/
    │   ├── api/audio/route.ts
    │   ├── api/carta/route.ts
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    └── lib/
        ├── firestore.ts
        └── santa.ts
```

---

## 8. Almacenamiento

Las cartas se guardan en la base de datos `(default)` de Cloud Firestore, colección `cartas`.

- Ubicación: `us-central1`, igual que Cloud Run.
- Autenticación: Application Default Credentials; sin claves JSON en el repositorio ni la imagen.
- Escrituras: documento `cartas/{id}` creado con `create` para evitar sobrescrituras.
- Fecha: `FieldValue.serverTimestamp()`.
- Retención: siete días completos desde la finalización del día de envío.
- Expiración: campo `expiraEn`, configurado como TTL para el collection group `cartas`.
- El borrado TTL no es inmediato y la carta puede permanecer brevemente disponible después del vencimiento.

---

## 9. Cómo correr en local

Requisitos: Node.js 20+, npm y acceso a Google Cloud mediante ADC.

```bash
npm install
gcloud auth application-default login
npm run dev
```

Abrir `http://localhost:3000`.

Habilitar Vertex AI y Cloud Text-to-Speech. La identidad local necesita `roles/aiplatform.user` para generar respuestas y audio.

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

La cuenta de servicio de Cloud Run necesita `roles/aiplatform.user` y `roles/datastore.user`; habilita Vertex AI, Cloud Text-to-Speech y Cloud Firestore en el proyecto. No se configuran claves JSON ni `FIRESTORE_EMULATOR_HOST` en Cloud Run. El endpoint de audio utiliza Gemini-TTS a través de Cloud Text-to-Speech.

---

## 11. Decisiones tomadas

- **Tipografía:** Fredoka 500 para títulos, Nunito Sans 500 para interfaz y cartas, e Imperial Script únicamente para la firma.
- **Nombre público:** la aplicación usa `Papa Noel` en títulos, metadatos, formularios y respuestas visuales.
- **Fondo GIF con velo:** mantiene legibles el formulario y los encabezados.
- **Insignia roja:** `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- **Sobre verde sobre rojo:** combina `#88000f`, `#4E7D5B` y `#1F4A33`.
- **Retrato sin texto:** el sello de la postal representa la cara de Papa Noel sin incluir su nombre dentro del círculo.
- **Selector de personalidad:** cuatro tarjetas ilustradas anteceden al formulario; al volver a escribir se vuelve a elegir Santa.
- **Voz de la postal:** Gemini-TTS genera audio bajo demanda con la misma voz masculina estilo abuelo para todas las personalidades.
- **Promesas de regalos:** los prompts permiten reconocer deseos, pero prohíben asegurar que Santa los llevará o entregará.
- **Animación SVG mejorada:** no usa GIF externo y permite movimiento independiente de trineo, renos, cartas y destellos.
- **Flujo de tres estados:** escritura, entrega animada y respuesta, precedidos por el selector de personalidad.
- **Animación sincronizada:** la petición y una espera mínima de 8 segundos se completan en paralelo.
- **Postal como papiro:** usa una carta antigua con retrato de Papa Noel.
- **Respuestas personalizadas:** Gemini en Vertex AI genera el texto según personalidad.
- **Validación duplicada:** cliente y servidor verifican campos vacíos y el límite de 500 caracteres.

---

## 12. Pendientes

- Añadir una interfaz visible para las cartas recientes.
- Incorporar rate limiting y moderación de contenido.
- Añadir pruebas unitarias para `generarRespuesta` y pruebas de integración para los endpoints.
- Cloud Logging recibe eventos estructurados con ID de operación, resultado, duración, código de error, base y región, sin datos personales.
- La métrica de logs `firestore_carta_write_failed` monitoriza eventos de escritura fallida.
- `npm run test:firestore` ejecuta las pruebas con el emulador y un proyecto `demo-*` aislado.
- La cuenta de servicio de Cloud Run utiliza `roles/datastore.user`; no utiliza `roles/editor` ni `roles/owner`.

---

## 13. Prueba visual de colores

- El título principal y el subtítulo usan color blanco para conservar contraste sobre el fondo de invierno.
- Los mensajes de los elfos usan texto blanco sobre un fondo oscuro semitransparente.
- La insignia `Oficina Postal del Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
- El botón `Enviar carta al Polo Norte` usa fondo rojo sólido `#88000f`, borde verde `#4E7D5B` y texto blanco.
