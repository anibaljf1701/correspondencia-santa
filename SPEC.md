# La Correspondencia de Santa — Especificación del Proyecto

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a los usuarios escribir una carta dirigida a Santa Claus, enviarla a la Oficina Postal del Polo Norte y recibir de inmediato una respuesta personalizada en formato de postal, además de consultar las cartas enviadas recientemente.

La aplicación está diseñada desde el inicio con una arquitectura limpia y preparada para ejecutarse en producción como contenedor en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `15.x` (App Router)
- **Lenguaje:** TypeScript (`strict: true`)
- **UI y estilos:** React `19.x` + Tailwind CSS `4.x` (`@tailwindcss/postcss`)
- **Backend:** Route Handlers de Next.js (`src/app/api/carta/route.ts`)
- **Empaquetado y despliegue:** Next.js `output: "standalone"`, Docker multi-etapa (`node:20-alpine`), Google Cloud Run (puerto `8080`, `0.0.0.0`)

---

## 3. Funcionalidades

### Formulario de carta (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (lado a lado en escritorio, apilado en dispositivos móviles) con estética navideña cálida y alto contraste.
- Tres campos obligatorios:
  - **Tu nombre** (máximo 80 caracteres en el input)
  - **Tu ciudad** (máximo 80 caracteres en el input)
  - **Tu carta para Santa** (máximo **500 caracteres**, con contador en tiempo real)
- **Chips de sugerencias rápidas:** cuatro frases navideñas predefinidas que se pueden añadir con un clic al cuerpo de la carta.
- **Envío y estado de carga:** botón `"Enviar carta al Polo Norte"` que deshabilita el formulario durante la petición y muestra el estado `"Los elfos están entregando tu carta..."`.
- Validación en cliente y servidor para evitar campos vacíos o cartas que excedan los 500 caracteres.

### Postal de Santa (`"Postal de Santa"`)
- Al recibir la respuesta de `POST /api/carta`, se muestra en el panel derecho una postal navideña con cabecera de correo aéreo del Polo Norte, sello postal decorativo, destinatario (`nombre` y `ciudad`), el mensaje generado por Santa, fecha/hora del matasellos y firma de Santa Claus.
- Antes de enviar la primera carta, muestra un estado inicial invitando a escribir en el formulario.

### Cartas recientes (`"Cartas recientes"`)
- Al cargar la página, consulta `GET /api/carta` para poblar el buzón con las cartas enviadas recientemente (ordenadas de la más nueva a la más antigua).
- Al enviar una nueva carta, la lista se actualiza de inmediato en la interfaz.
- Cada elemento muestra el remitente, la ciudad, la fecha, el texto de la carta y un enlace `"Ver postal de respuesta →"` para abrir su postal en la pestaña principal.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore               # Excluye node_modules, .next, .git y .env* del build Docker
├── .gcloudignore               # Excluye archivos innecesarios al desplegar en Google Cloud
├── .gitignore                  # Ignora dependencias, builds y archivos .env* en Git
├── Dockerfile                  # Build multi-etapa (deps, builder, runner) en 0.0.0.0:8080
├── SPEC.md                     # Documentación técnica y funcional del proyecto
├── next.config.ts              # Configuración de Next.js con output: "standalone"
├── package.json                # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs          # Plugin @tailwindcss/postcss para Tailwind CSS v4
├── tsconfig.json               # Configuración TypeScript con alias @/* -> ./src/*
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts    # Endpoints GET y POST /api/carta
    │   ├── globals.css         # Estilos base, fuente serif festiva y borde postal
    │   ├── layout.tsx          # Layout raíz con lang="es" y metadatos
    │   └── page.tsx            # Interfaz principal de dos paneles
    └── lib/
        └── santa.ts            # Plantillas de respuesta y almacenamiento en memoria
```

---

## 5. Cómo correr en local

Requisitos previos: **Node.js 20+** y **npm**.

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir en el navegador:
   `http://localhost:3000`

Otros comandos útiles:
- Verificar tipos TypeScript: `npx tsc --noEmit`
- Compilar versión de producción (`standalone`): `npm run build`
- Ejecutar compilación de producción localmente: `npm run start`

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa configurado para escuchar en `HOSTNAME="0.0.0.0"` y `PORT=8080` con usuario no-root (`nextjs`).

### Opción A: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

### Opción B: Construir imagen Docker manualmente y desplegar
```bash
docker build -t correspondencia-santa .
# Probar localmente en el puerto 8080:
docker run -p 8080:8080 correspondencia-santa
```
Luego subir la imagen a Artifact Registry y desplegarla en Cloud Run apuntando al puerto `8080`.

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA (por ahora):** `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 5 plantillas cálidas en español que personalizan el saludo con el `nombre` y la `ciudad` y mencionan a los elfos, a Rodolfo o al trineo. Se aisló en una función dedicada para poder sustituirla por una llamada a un modelo de IA sin cambiar la API ni el frontend.
- **Almacenamiento en memoria del servidor:** Las cartas recientes se guardan en un arreglo en memoria (`globalThis.__cartasRecientes`, con un tope de `50` registros recientes) dentro de `src/lib/santa.ts`. Usar `globalThis` evita que el Hot Module Replacement (HMR) en desarrollo reinicie la lista, aunque los datos no sobreviven a reinicios del contenedor o escalado horizontal en Cloud Run.
- **Tipografías del sistema sin descarga externa:** `layout.tsx` y `globals.css` utilizan pilas tipográficas del sistema (sans-serif para UI y `Georgia` / serif clásica para la postal) para garantizar que `npm run build` y el `Dockerfile` funcionen sin depender de acceso de red a fuentes externas durante el build.
- **Modo `standalone` en Next.js:** Reduce drásticamente el tamaño de la imagen Docker final al copiar únicamente `.next/standalone` y `.next/static`.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa:** Reemplazar la implementación actual de `generarRespuesta` en `src/lib/santa.ts` (por ejemplo, haciéndola `async` e integrando la API de Gemini) para generar respuestas únicas basadas en el contenido real de la carta del usuario.
- **Persistencia permanente de cartas:** Sustituir el almacenamiento en memoria por una base de datos persistente (como Cloud Firestore, Cloud SQL / PostgreSQL o Redis) para conservar las cartas entre reinicios e instancias de Cloud Run.
- **Moderación y control de abuso:** Agregar rate limiting por IP y moderación básica de contenido antes de publicar cartas en la pestaña de `"Cartas recientes"`.
- **Pruebas automatizadas:** Añadir pruebas unitarias para `generarRespuesta` y pruebas de integración para `GET` y `POST /api/carta`.
