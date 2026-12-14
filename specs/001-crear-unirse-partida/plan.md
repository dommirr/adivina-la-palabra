# Implementation Plan: Crear y unirse a una partida

**Branch**: `001-crear-unirse-partida` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-crear-unirse-partida/spec.md`

## Summary

Un jugador crea una partida con un apodo y recibe un código de 6 caracteres y un enlace; un segundo jugador se une con el enlace o el código. Al unirse el segundo, la sala se cierra y ambos pasan a una pantalla de preparación (destino final de esta feature).

Enfoque técnico: monorepo nuevo (el repositorio aún no tiene `apps/` ni `packages/`). Las reglas puras (validar apodo, normalizar código, decidir si se puede unir) viven en `packages/shared` con pruebas unitarias. `apps/api` (NestJS) expone REST para crear, unirse y consultar, y Socket.IO para avisar al creador en tiempo real; el estado vive en memoria tras una interfaz de repositorio. `apps/web` (Next.js) guarda la identidad en `sessionStorage` y se suscribe a los cambios de la partida. Detalle de decisiones en [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript estricto (`strict: true`), Node.js 22 LTS

**Primary Dependencies**: Next.js, React, Tailwind, TanStack Query, Axios, Zustand, socket.io-client (web); NestJS, `@nestjs/websockets`, `@nestjs/platform-socket.io`, class-validator, class-transformer (api)

**Storage**: En memoria detrás de la interfaz `GameRepository` (sin persistencia permanente, constitución IX)

**Testing**: Vitest en los tres paquetes (la web con React Testing Library). El CLI de Nest 12 genera el proyecto con Vitest y oxlint en lugar de Jest, y se respetó

**Target Platform**: Navegadores modernos; servidor Node en un solo proceso

**Project Type**: Aplicación web (frontend + backend) en monorepo con npm workspaces

**Performance Goals**: El creador ve al rival en menos de 2 s (SC-003); crear partida en menos de 15 s desde la carga (SC-001)

**Constraints**: Un solo proceso del servidor (el estado en memoria no se comparte entre procesos); sin login; solo español

**Scale/Scope**: Decenas de partidas simultáneas; 4 pantallas (inicio, unirse, espera, preparación) y 1 pantalla de error/partida terminada

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento |
|---|---|
| I. Tipado estricto | `strict: true` en los tres paquetes; sin `any`; los payloads de socket se tipan con tipos de `shared` y se estrechan con `unknown`. ✅ |
| II. Monorepo con núcleo compartido | Tipos, códigos de error y reglas en `packages/shared`, sin dependencias de React ni Nest. Web y api no duplican nada. ✅ |
| III. Componentes pequeños y lógica separada | Lógica en hooks (`useCreateGame`, `useJoinGame`, `useGameSocket`) y `utils.ts`; componentes de presentación. ✅ |
| IV. Interfaces completas y accesibles | Cada pantalla define loading/empty/error/data, roles y `aria-*`; tokens de Tailwind. ✅ |
| V. Backend NestJS disciplinado | Controladores delgados, DTOs con class-validator, excepciones nativas, `ConfigService` para plazos (caducidad, gracia). ✅ |
| VI. Reglas puras y probadas | Validación de apodo, normalización de código y decisión de unión como funciones puras con pruebas unitarias. ✅ |
| VII. Plan previo | Este plan y `tasks.md` son el plan; se pide confirmación antes de implementar. ✅ |
| VIII. Calidad como puerta | `lint`, `tsc --noEmit` y `test` deben pasar antes de cerrar. ✅ |
| IX. Alcance v1 | Solo español, sin cuentas, memoria tras repositorio. ✅ |

Sin violaciones; no se requiere Complexity Tracking. Re-evaluación tras el diseño (Phase 1): sin cambios, sigue cumpliendo.

## Project Structure

### Documentation (this feature)

```text
specs/001-crear-unirse-partida/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── rest.md
│   └── realtime.md
└── tasks.md             # lo genera /speckit-tasks
```

### Source Code (repository root)

```text
package.json                         # workspaces: apps/*, packages/*
tsconfig.base.json                   # strict: true

packages/shared/
└── src/
    ├── types.ts                     # Game, Player, GameView, GameStatus, errores
    ├── nickname.ts                  # validateNickname, normalizeNickname
    ├── code.ts                      # GAME_CODE_ALPHABET, normalizeCode, isValidCode
    ├── join.ts                      # decideJoin (regla pura de unión)
    ├── index.ts
    └── *.test.ts

apps/api/
└── src/
    ├── games/
    │   ├── games.module.ts
    │   ├── games.controller.ts      # POST /games, POST /games/:code/join, GET /games/:code
    │   ├── games.service.ts
    │   ├── games.gateway.ts         # Socket.IO: suscripción y eventos
    │   ├── dto/
    │   ├── game.repository.ts       # interfaz GameRepository
    │   ├── in-memory-game.repository.ts
    │   └── code-generator.ts
    ├── app.module.ts
    └── main.ts
    test/                            # pruebas del servicio y e2e del flujo

apps/web/
└── src/
    ├── app/
    │   ├── page.tsx                 # inicio: crear / unirse con código
    │   └── partida/[code]/page.tsx  # unirse por enlace, espera y preparación
    ├── components/                  # presentación: NicknameForm, CodeInput, WaitingRoom, ...
    ├── hooks/                       # useCreateGame, useJoinGame, useGame, useGameSocket
    ├── lib/                         # cliente Axios, identidad en sessionStorage
    └── store/                       # Zustand: identidad del jugador
```

**Structure Decision**: Monorepo de la sección 'Estructura' de `CLAUDE.md` (`apps/web`, `apps/api`, `packages/shared`). Es una creación desde cero, por lo que la tarea 1 es el andamiaje de los workspaces. Antes de crear código en `apps/api` y `apps/web` hay que cargar las skills `nestjs-backend` y `ui-components`.

### Decisión de andamiaje (fija, no volver a preguntar)

- `apps/web` y `apps/api` se crean con el CLI oficial (Next.js y Nest.js) en modo no interactivo; no se escriben a mano.
- Los archivos de ejemplo que genere el CLI se borran sin leerlos.
- Los archivos que haya que cambiar se sobrescriben directamente.
- En Nest.js se usan las banderas `--no-observe --skip-skills`.
- Solo se consulta al usuario si un requisito del spec es incompatible con lo que genera el CLI.

## Complexity Tracking

Sin violaciones de la constitución que justificar.
