# Implementation Plan: Partida completa

**Branch**: `002-partida-completa` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-partida-completa/spec.md`

## Summary

Continúa la partida de la 001 desde la preparación: cada jugador confirma una cadena secreta de 5 palabras; luego adivinan por turnos las 4 palabras ocultas del rival, con pista de letra que cuesta el turno, hasta que uno gana; al final pueden pedir revancha. Se añaden tema claro y oscuro, y la caducidad y el abandono pasan a cubrir todas las fases.

Enfoque técnico: las reglas (normalizar y validar palabras, pistas, transiciones de turno, revancha y vistas por jugador) son funciones puras en `packages/shared`. `apps/api` añade endpoints REST por acción y reutiliza la difusión `game:updated` de la 001, que ya construye una vista por receptor, de modo que la cadena del rival nunca sale del servidor. `apps/web` sustituye la pantalla provisional de preparación por las pantallas de cadena, juego y resultado, con la lógica en hooks. Detalle de decisiones en [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript estricto (`strict: true`), Node.js 22 LTS

**Primary Dependencies**: Las de la 001, sin dependencias nuevas: Next.js, React, Tailwind, TanStack Query, Axios, Zustand, socket.io-client (web); NestJS, `@nestjs/websockets`, `@nestjs/platform-socket.io`, class-validator, class-transformer (api)

**Storage**: En memoria tras `GameRepository` (sin cambios en la interfaz); preferencia de tema en `localStorage` del navegador

**Testing**: Vitest en los tres paquetes (React Testing Library en web; supertest y socket.io-client en los e2e de api)

**Target Platform**: Navegadores modernos de móvil y escritorio; servidor Node en un solo proceso

**Project Type**: Aplicación web (frontend + backend) en monorepo con npm workspaces

**Performance Goals**: Resultado de cada acción visible en ambas pantallas en menos de 1 s (SC-002)

**Constraints**: Las palabras ocultas, pistas e historial del rival nunca llegan al navegador (FR-027); un solo proceso del servidor (la atomicidad depende del servicio síncrono); solo español

**Scale/Scope**: Decenas de partidas simultáneas; 5 pantallas nuevas o reemplazadas (cadena, espera de cadena, juego, resultado, terminada ampliada) y selector de tema global

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento |
|---|---|
| I. Tipado estricto | Vistas y transiciones tipadas con uniones discriminadas en `shared`; cuerpos de petición validados con DTOs; sin `any`. ✅ |
| II. Monorepo con núcleo compartido | Normalización, validación, pistas, transiciones y construcción de vistas viven en `shared`; api y web solo las usan. ✅ |
| III. Componentes pequeños y lógica separada | Hooks `useChainForm`, `usePlayActions`, `useRematch`, `useTheme`, `useGameAnnouncements`; componentes de presentación por pieza (tablero, campo, historial, avance). ✅ |
| IV. Interfaces completas y accesibles | Cuatro estados por pantalla, `aria-live` para turnos y resultados, historial con texto además de color, tokens de Tailwind también en tema oscuro. ✅ |
| V. Backend NestJS disciplinado | Controlador delgado con un endpoint por acción, DTOs con class-validator, errores con excepciones nativas y códigos de `shared`, `GAME_IDLE_TTL_MS` por `ConfigService`. ✅ |
| VI. Reglas puras y probadas | Cada regla y transición con pruebas unitarias; el azar del sorteo se inyecta para que las reglas sean deterministas. ✅ |
| VII. Plan previo | Este plan y `tasks.md`; sin dependencias nuevas; solo se añade una variable a `apps/api/.env.example`, no a `.env`. ✅ |
| VIII. Calidad como puerta | `lint`, `typecheck` y `test` deben pasar antes de cerrar. ✅ |
| IX. Alcance v1 | Solo español, sin cuentas, memoria tras repositorio; nada de lo fuera de alcance de la spec. ✅ |

Sin violaciones. Re-evaluación tras el diseño (Phase 1): sin cambios; la regla "gana con 4 palabras ocultas" ya está alineada con la constitución 1.0.1.

## Project Structure

### Documentation (this feature)

```text
specs/002-partida-completa/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── rest.md
│   ├── realtime.md
│   └── ui.md
└── tasks.md             # lo genera /speckit-tasks
```

### Source Code (repository root)

```text
packages/shared/src/
├── types.ts                 # amplía GameStatus, EndReason, GameErrorCode, Player, Game, GameView; nuevos PlayView, BoardView, ResultView, HistoryEntry
├── word.ts                  # normalizeWord, wordsEqual, validateWord, validateChain       (nuevo)
├── hint.ts                  # visiblePrefix, canRequestHint, checkGuessShape              (nuevo)
├── play.ts                  # confirmChain, startPlay, applyGuess, applyHint               (nuevo)
├── rematch.ts               # proposeRematch, declineRematch, resetForRematch             (nuevo)
├── views.ts                 # buildPreparationView, buildPlayView, buildResultView        (nuevo)
├── lifecycle.ts             # añade isIdleExpired
└── *.test.ts

apps/api/src/games/
├── games.controller.ts      # PUT chain, POST guess, hint, rematch, rematch/decline
├── games.service.ts         # orquesta transiciones; sorteo con crypto.randomInt; gracia y caducidad ampliadas
├── game-view.ts             # compone la vista con las funciones de views.ts
├── game-errors.ts           # nuevos códigos y `details`
├── dto/                     # confirm-chain.dto.ts, guess.dto.ts, move.dto.ts   (nuevos)
└── games.service.spec.ts
apps/api/test/games.e2e-spec.ts  # partida completa y comprobación de privacidad
apps/api/.env.example            # + GAME_IDLE_TTL_MS

apps/web/src/
├── app/layout.tsx           # script de tema en <head>, suppressHydrationWarning, ThemeToggle
├── app/globals.css          # tokens para [data-theme="dark"] y @custom-variant dark
├── components/
│   ├── game-screen.tsx      # enruta por status: preparing / playing / finished / ended
│   ├── preparation-screen.tsx   # reemplaza el destino provisional de la 001
│   ├── chain-form.tsx, chain-waiting.tsx
│   ├── play-screen.tsx, turn-indicator.tsx, board.tsx, guess-form.tsx, hint-button.tsx
│   ├── progress-summary.tsx, history-list.tsx
│   ├── result-screen.tsx, chains-reveal.tsx, rematch-controls.tsx
│   ├── game-ended-screen.tsx    # mensajes por endReason
│   └── theme-toggle.tsx
├── hooks/                   # use-chain-form, use-play-actions, use-rematch, use-theme, use-game-announcements
└── lib/                     # api.ts (nuevas llamadas), messages.ts (textos y errores nuevos), theme.ts
```

**Structure Decision**: Misma estructura de la 001 (`apps/web`, `apps/api`, `packages/shared`), sin carpetas nuevas de primer nivel. Antes de tocar `apps/api` y `apps/web` hay que cargar las skills `nestjs-backend` y `ui-components` (CLAUDE.md). Orden recomendado: `shared` (reglas y pruebas) → `api` (endpoints, servicio, e2e) → `web` (pantallas) → tema.

## Complexity Tracking

Sin violaciones de la constitución que justificar.
