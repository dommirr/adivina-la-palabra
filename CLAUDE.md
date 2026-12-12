# Contexto del Proyecto

Se trata de un juego de adivinar palabras: cada jugador escribe 5 palabras relacionadas y el otro debe adivinar la palabra siguiente. La primera palabra se visualiza completa mientras que la segunda visualiza solo la inicial. Cada jugador debe intentar adivinar la palabra segun la relacion de la anterior y de la inicial, tambien puede pedir la letra que sigue de la inicial, pero pierde el turno. El primero en adivinar las 5 palabras es el ganador.

## Stack Tecnológico

- Frontend: React / Next.js, TypeScript, Tailwind, Tanstack Query, Axios, Zustand.
- Backend / API: Node.js, NestJS,
- Testing: Jest / Vitest / React Testing Library

## Comandos Clave

- Desarrollo: `npm run dev`
- Tests: `npm run test`
- Linter / Tipos: `npm run lint` y `npx tsc --noEmit`

## Reglas Estrictas

1. **Planificación primero:** Antes de modificar más de 2 archivos, presenta un plan breve y espera confirmación.
2. **Tipado estricto:** Prohibido usar `any` en TypeScript.
3. **Componentes:** Mantener componentes pequeños, reutilizables y separados de la lógica de negocio. Abstraer logica similar a custom hook o archivo `utils.ts`
4. **Prohibido:** No modificar archivos de configuración de entorno (`.env`), carpetas de compilación (`/dist`, `/build`, `node_modules`) ni dependencias sin avisar.
