# La Correspondencia de Papa Noel

Aplicación navideña construida con Next.js donde los usuarios escriben una carta a Papa Noel, la envían al Polo Norte y reciben una respuesta personalizada presentada como una carta antigua.

## Características

- Formulario con nombre, ciudad y carta.
- Validación de campos y límite de 500 caracteres.
- Animación de trineo, renos y reparto de cartas durante ocho segundos.
- Respuesta personalizada de Papa Noel presentada como papiro.
- Diseño adaptado a dispositivos móviles y escritorio.
- API integrada con Next.js App Router.
- Preparado para despliegue en Google Cloud Run con Docker.

## Tecnologías

- Next.js 15 y App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Edu VIC WA NT Hand
- Imperial Script
- Docker y Google Cloud Run

## Ejecutar en local

Requisitos:

- Node.js 20 o superior
- npm

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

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
  "carta": "Querido Papa Noel..."
}
```

Devuelve el registro creado con la respuesta generada.

### Consultar cartas recientes

`GET /api/carta`

Devuelve las cartas almacenadas en memoria, ordenadas desde la más reciente.

> Las cartas se almacenan temporalmente en memoria. Se pierden al reiniciar el servidor o cambiar de instancia.

## Despliegue con Docker

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

La aplicación escucha en `0.0.0.0:8080`.

## Documentación

La especificación funcional y técnica completa se encuentra en [`SPEC.md`](./SPEC.md).
