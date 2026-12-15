# Adivina la Palabra

Juego web de adivinar palabras para 2 jugadores en remoto, con una interfaz minimalista y centrada, similar (no igual) a [Contexto](https://contexto.me/es). Solo español, sin login.

## Cómo se juega

- Un jugador crea la partida y comparte el código o enlace. Cuando se une el segundo jugador la sala se cierra y nadie más puede entrar.
- Cada jugador escribe 5 palabras relacionadas entre sí. El rival ve la primera y debe adivinar las 4 siguientes en orden.
- La primera palabra se muestra completa; de la siguiente solo se ve la inicial. Se adivina según la relación con la palabra anterior y la inicial.
- Si aciertas, sigues intentando. Si fallas, pasa el turno.
- Puedes pedir la siguiente letra: solo la ves tú, pierdes el turno y no puedes adivinar en él.
- La comparación ignora tildes y mayúsculas.
- Gana quien adivine primero las 4 palabras ocultas del rival.

## Estructura (monorepo con npm workspaces)

| Ruta | Contenido |
|---|---|
| `apps/web` | Next.js, TypeScript, Tailwind, TanStack Query, Axios, Zustand |
| `apps/api` | NestJS (REST + Socket.IO), estado en memoria tras una interfaz de repositorio |
| `packages/shared` | Tipos y reglas puras del juego, usados por web y api |

Identidad del jugador: id guardado en `sessionStorage`, para poder probar en local con dos pestañas.

## Comandos

- Desarrollo: `npm run dev`
- Tests: `npm run test`
- Lint y tipos: `npm run lint` y `npx tsc --noEmit`

## Flujo de trabajo (Spec Kit)

Toda feature pasa por Spec Kit: `/speckit-specify` → `/speckit-clarify` (opcional) → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`. Los artefactos viven en `specs/`.

**Una rama por spec:** cada feature se desarrolla en su propia rama con el mismo nombre que su carpeta en `specs/` (por ejemplo `001-crear-unirse-partida`), creada desde `master`. Antes de ejecutar `/speckit-specify` asegúrate de estar en `master` actualizado, y antes de `/speckit-plan` verifica que la rama actual corresponde a la feature. No mezcles dos specs en la misma rama.

Los principios del proyecto están en `.specify/memory/constitution.md` y son la fuente de verdad. Léela antes de proponer arquitectura; si algo la contradice, avisa en lugar de implementarlo.

Cuándo no seguir el flujo: preguntas, exploración de código y cambios solo de documentación se hacen directo.

## Skills: cárgalas antes de actuar

| Acción | Skill |
|---|---|
| Crear o modificar código en `apps/api` | `nestjs-backend` |
| Crear o modificar componentes o páginas en `apps/web` | `ui-components` |

Después de cerrar una feature, pasa el agente `qa-reviewer` sobre el diff.

## Reglas esenciales

El detalle está en la constitución; estas aplican incluso fuera de Spec Kit:

1. **Plan primero:** antes de modificar más de 2 archivos, presenta un plan breve y espera confirmación.
2. **Sin `any`:** TypeScript estricto en todos los paquetes.
3. **Lógica fuera de los componentes:** custom hooks o `utils.ts`; reglas del juego solo en `packages/shared`.
4. **Prohibido sin avisar:** modificar `.env`, `/dist`, `/build`, `node_modules` o dependencias.
5. **Git:** Conventional Commits con scope por área (`feat(api): …`, `feat(web): …`, `feat(shared): …`). No hagas push sin que te lo pida.
