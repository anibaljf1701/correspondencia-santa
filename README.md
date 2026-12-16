# La Correspondencia de Papa Noel

Aplicación navideña construida con Next.js donde los usuarios escriben una carta a Papa Noel, la envían al Polo Norte y reciben una respuesta personalizada presentada como una carta antigua.

## Características

- Formulario con nombre, ciudad y carta.
- Validación de campos y límite de 500 caracteres.
- Selector de personalidad de Papa Noel: futbolista, música y danza, dibujos animados o tradicional.
- Animación de trineo, renos y reparto de cartas durante ocho segundos.
- Respuesta personalizada de Papa Noel presentada como papiro.
- Reproducción opcional de la respuesta con Gemini-TTS; todas las personalidades comparten la misma voz masculina de abuelo.
- Al escribir otra carta, vuelve a abrirse el selector para elegir una personalidad; el nombre y la ciudad se conservan.
- Respuestas generadas con Gemini en Vertex AI usando el SDK `@google/genai`.
- Diseño adaptado a dispositivos móviles y escritorio.
- API integrada con Next.js App Router.
- Preparado para despliegue en Google Cloud Run con Docker.

## Tecnologías

- Next.js 15 y App Router
- React 19
- TypeScript
- `@google/genai` con Vertex AI
- `@google-cloud/text-to-speech`
- Tailwind CSS 4
- Fredoka para los títulos y el rótulo de la oficina.
- Nunito Sans para la interfaz y las cartas; Imperial Script se usa únicamente en la firma de Papa Noel.
- Docker y Google Cloud Run

## Ejecutar en local

Requisitos:

- Node.js 20 o superior
- npm

```bash
npm install
gcloud auth application-default login
npm run dev
```

Abrir `http://localhost:3000`.

Las llamadas a Google Cloud usan Application Default Credentials (ADC). La cuenta autenticada debe tener `roles/aiplatform.user` en el proyecto configurado. Deben estar habilitadas las APIs de Vertex AI y Cloud Text-to-Speech y la facturación del proyecto. No se necesitan credenciales en el navegador.

Las respuestas escritas usan `gemini-3.8-flash`. La voz usa `gemini-2.5-flash-tts`, voz masculina `Charon` en `es-US` y un prompt fijo para una narración de abuelo afectuosa, grave y pausada. El acento rioplatense se solicita como estilo y puede variar en el resultado.

## Comandos disponibles

```bash
npm run dev
npm run build
npm run start
npx tsc --noEmit
```

## API

### Enviar una carta

`POST /api/carta`

```json
{
  "nombre": "Sofía",
  "ciudad": "Santiago",
  "carta": "Querido Papa Noel...",
  "personalidad": "tradicional"
}
```

`personalidad` acepta `futbol`, `musico`, `dibujos` o `tradicional`. Si se omite o el valor no es válido, se usa `tradicional`.

Genera la respuesta con Gemini en Vertex AI y devuelve `201`:

```json
{
  "respuesta": "¡Ho, ho, ho! ..."
}
```

Los datos inválidos devuelven `400` con `{ "error": "..." }`. Si Gemini no está disponible o falla la autenticación, devuelve `502`. Los prompts son infantiles y prohíben prometer que Santa llevará o entregará los regalos solicitados.

### Generar la voz de una carta

`POST /api/audio` genera un MP3 bajo demanda. La interfaz lo invoca cuando se pulsa **Escuchar la carta**; no se genera audio automáticamente al enviar la carta.

```json
{
  "text": "Gracias por tu carta. Te mando un abrazo desde el Polo Norte.",
  "personalidad": "tradicional"
}
```

La respuesta correcta es binaria con tipo `audio/mpeg`. Se limita el texto a 4000 caracteres. La selección de personalidad cambia la respuesta escrita, pero no la voz ni su cadencia. Cada solicitud de síntesis puede generar cargos de Cloud Text-to-Speech.

### Consultar cartas recientes

`GET /api/carta`

Devuelve `{ "cartas": [...] }` con las cartas almacenadas en memoria, ordenadas desde la más reciente. Cada registro incluye nombre, ciudad, carta, respuesta y fecha de creación.

> Las cartas se almacenan temporalmente en memoria. Se pierden al reiniciar el servidor o cambiar de instancia.

## Despliegue con Docker

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

La aplicación escucha en `0.0.0.0:8080`.

En Cloud Run, la cuenta de servicio de ejecución necesita `roles/aiplatform.user` en el proyecto indicado arriba. Las APIs de Vertex AI y Cloud Text-to-Speech deben estar habilitadas. No configures credenciales de usuario dentro de la imagen.

## Documentación

La especificación funcional y técnica completa se encuentra en [`SPEC.md`](./SPEC.md).
