# La Correspondencia de Papa Noel

Aplicación navideña construida con Next.js donde los usuarios escriben una carta a Papa Noel, la envían al Polo Norte y reciben una respuesta personalizada presentada como una carta antigua.

## Características

- Formulario con nombre, ciudad y carta.
- Validación de campos y límite de 500 caracteres.
- Selector de personalidad de Papa Noel: músico, tecnológico o tradicional.
- Animación de trineo, renos y reparto de cartas durante ocho segundos.
- Respuesta personalizada de Papa Noel presentada como papiro.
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

La llamada local usa Application Default Credentials (ADC). La cuenta autenticada debe tener el rol `roles/aiplatform.user` en el proyecto configurado. No se necesitan credenciales en el navegador.

La integración está configurada en el servidor con el proyecto `gen-lang-client-0300311683`, la ubicación `global` y el modelo `gemini-3.8-flash`.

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

`personalidad` acepta `musico`, `tecnologico` o `tradicional`. Si se omite o el valor no es válido, se usa `tradicional`.

Genera la respuesta con Gemini en Vertex AI y devuelve `201`:

```json
{
  "respuesta": "¡Ho, ho, ho! ..."
}
```

Los datos inválidos devuelven `400` con `{ "error": "..." }`. Si Vertex AI no está disponible o falla la autenticación, devuelve `502`.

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

En Cloud Run, la cuenta de servicio de ejecución necesita el rol `roles/aiplatform.user` en el proyecto indicado arriba. La API de Vertex AI debe estar habilitada. No configures credenciales de usuario dentro de la imagen.

## Documentación

La especificación funcional y técnica completa se encuentra en [`SPEC.md`](./SPEC.md).
