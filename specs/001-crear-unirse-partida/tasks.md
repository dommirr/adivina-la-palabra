---

description: "Lista de tareas de la spec 001: crear y unirse a una partida"
---

# Tasks: Crear y unirse a una partida

**Input**: Documentos de diseño en `/specs/001-crear-unirse-partida/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Incluidos. La constitución (VI) exige pruebas unitarias para las reglas puras, y el plan define pruebas de servicio, e2e y de componentes.

**Organization**: Tareas agrupadas por historia de usuario para implementar y probar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: Historia de usuario a la que pertenece (US1–US4)
- Las rutas son relativas a la raíz del repositorio

## Reglas que aplican a todas las tareas

- Antes de crear o modificar código en `apps/api`, cargar la skill `nestjs-backend`. Antes de crear componentes o páginas en `apps/web`, cargar la skill `ui-components`.
- Sin `any`; TypeScript con `strict: true`. Reglas del juego y validaciones solo en `packages/shared`.
- Andamiaje con el CLI oficial en modo no interactivo (decisión fija registrada en el plan): borrar los archivos de ejemplo sin leerlos y sobrescribir directamente los que haya que cambiar. En Nest usar `--no-observe --skip-skills`. Solo se consulta al usuario si un requisito del spec es incompatible con lo que genera el CLI.
- Conventional Commits con scope (`feat(shared)`, `feat(api)`, `feat(web)`, `chore`). No hacer push sin que lo pidan.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Crear el monorepo de cero (hoy no existen `apps/` ni `packages/`).

- [ ] T001 Crear `package.json` raíz con npm workspaces (`apps/*`, `packages/*`) y los scripts `dev`, `test`, `lint` que ejecutan cada workspace, y `tsconfig.base.json` con `strict: true` en `package.json` y `tsconfig.base.json`
- [ ] T002 Crear el paquete `packages/shared` (nombre `@adivina/shared`, solo TypeScript, sin dependencias de React ni Nest) con Vitest, `tsconfig.json` que extiende la base, y los scripts `test`, `lint` y `build` en `packages/shared/package.json`
- [ ] T003 Generar `apps/api` con el CLI oficial de Nest en modo no interactivo (`--no-observe --skip-skills`, npm, sin git propio); borrar los archivos de ejemplo sin leerlos, activar `strict: true` en `apps/api/tsconfig.json` y declarar la dependencia de `@adivina/shared`
- [ ] T004 Generar `apps/web` con el CLI oficial de Next.js en modo no interactivo (TypeScript, Tailwind, ESLint, App Router, `src/`, npm, sin git propio); borrar los archivos de ejemplo sin leerlos, activar `strict: true` en `apps/web/tsconfig.json` y declarar la dependencia de `@adivina/shared`
- [ ] T005 Instalar las dependencias que listan el plan y la constitución: `@nestjs/websockets`, `@nestjs/platform-socket.io`, `@nestjs/config`, `class-validator`, `class-transformer`, `supertest` y `socket.io-client` (pruebas) en `apps/api/package.json`; `@tanstack/react-query`, `axios`, `zustand`, `socket.io-client`, Vitest y React Testing Library en `apps/web/package.json` (avisar al usuario de la lista antes de instalar, regla 4 de CLAUDE.md)
- [ ] T006 [P] Configurar variables de entorno de ejemplo en `apps/api/.env.example` (`GAME_WAITING_TTL_MS=1800000`, `GAME_DISCONNECT_GRACE_MS=10000`, `WEB_ORIGIN=http://localhost:3000`, `PORT=3001`) y `apps/web/.env.example` (`NEXT_PUBLIC_API_URL=http://localhost:3001`); no tocar ningún `.env` real
- [ ] T007 Verificar que `npm run lint`, `npx tsc --noEmit` y `npm run test` se ejecutan sin errores sobre el esqueleto vacío en la raíz

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, reglas puras y base de API/web que necesitan todas las historias.

**⚠️ CRITICAL**: Ninguna historia puede empezar hasta terminar esta fase.

### Núcleo compartido (`packages/shared`)

- [ ] T008 [P] Definir en `packages/shared/src/types.ts` los tipos `GameStatus` (`"waiting" | "preparing" | "ended"`), `PlayerRole` (`"creator" | "guest"`), `EndReason` (`"player_left" | null`), `Player` (`id`, `nickname`, `role`), `Game` (`code`, `status`, `players`, `endReason`, `createdAt`, `lastActivityAt`), `GameView` (`code`, `status`, `endReason`, `players: { nickname, role }[]`, `me: { nickname, role }`, sin `id` de jugadores), `GameErrorCode` (`GAME_NOT_FOUND`, `GAME_FULL`, `NICKNAME_TAKEN`, `NICKNAME_INVALID`, `NOT_A_PLAYER`) y los tipos de petición y respuesta de [contracts/rest.md](./contracts/rest.md)
- [ ] T009 [P] Implementar `normalizeNickname` y `validateNickname` en `packages/shared/src/nickname.ts`: `validateNickname` recorta espacios, exige "entre 2 y 20 caracteres visibles" contados como grafemas con `Intl.Segmenter`, rechaza caracteres de control y devuelve motivo `too_short`, `too_long` o `invalid_chars`; `normalizeNickname` pasa a minúsculas, quita tildes y recorta
- [ ] T010 [P] Implementar en `packages/shared/src/code.ts` `GAME_CODE_ALPHABET` = `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (sin `I`, `L`, `O`, `0`, `1`), `GAME_CODE_LENGTH` = 6, `normalizeCode` (mayúsculas, quita espacios y guiones) e `isValidCode` (6 caracteres del alfabeto)
- [ ] T011 Implementar `decideJoin(game, nickname, playerId?)` en `packages/shared/src/join.ts` que devuelve `{ kind: "rejoin" }` si `playerId` ya pertenece a la partida, `{ kind: "join" }` si hay lugar, o `{ kind: "error", code }` con `GAME_FULL` (ya hay 2 jugadores y quien llama no es uno de ellos) o `NICKNAME_TAKEN` (mismo apodo que el creador según `normalizeNickname`); depende de T008, T009
- [ ] T012 [P] Pruebas unitarias de apodo (límites 2 y 20, recorte, tildes, emojis y caracteres combinados, caracteres de control, comparación sin mayúsculas ni tildes) en `packages/shared/src/nickname.test.ts`
- [ ] T013 [P] Pruebas unitarias de código (alfabeto sin caracteres ambiguos, normalización con minúsculas, espacios y guiones, longitud inválida) en `packages/shared/src/code.test.ts`
- [ ] T014 Pruebas unitarias de `decideJoin` (unirse, rejoin, partida completa, apodo repetido con otra mayúscula o tilde, `rejoin` tiene prioridad sobre `GAME_FULL`) en `packages/shared/src/join.test.ts`
- [ ] T015 Exportar todo desde `packages/shared/src/index.ts`

### Base de la API (`apps/api`)

- [ ] T016 [P] Definir la interfaz `GameRepository` en `apps/api/src/games/game.repository.ts` (`create`, `findByCode`, `update`, `delete`, `listAll`, con comentario de que cualquier implementación debe ofrecer escritura atómica condicionada) e implementarla en memoria en `apps/api/src/games/in-memory-game.repository.ts`
- [ ] T017 [P] Implementar el generador de códigos en `apps/api/src/games/code-generator.ts` con `crypto.randomInt` sobre `GAME_CODE_ALPHABET` y reintento si hay colisión
- [ ] T018 [P] Crear un filtro o utilidad de errores en `apps/api/src/games/game-errors.ts` que lance las excepciones nativas de Nest (`NotFoundException`, `ConflictException`, `BadRequestException`, `ForbiddenException`) con el cuerpo `{ statusCode, error, message, code }` donde `code` es un `GameErrorCode`
- [ ] T019 Configurar `ConfigModule` global y los valores `GAME_WAITING_TTL_MS`, `GAME_DISCONNECT_GRACE_MS` y `WEB_ORIGIN` leídos con `ConfigService` (sin secretos hardcodeados), prefijo global `/api` y CORS hacia `WEB_ORIGIN` en `apps/api/src/app.module.ts` y `apps/api/src/main.ts`
- [ ] T020 Crear `GamesModule` (controlador, servicio y pasarela vacíos que se completan en cada historia) y registrarlo en `apps/api/src/games/games.module.ts` y `apps/api/src/app.module.ts`

### Base de la web (`apps/web`)

- [ ] T021 [P] Crear el cliente Axios con `NEXT_PUBLIC_API_URL`, que añade `X-Player-Id` cuando hay sesión, en `apps/web/src/lib/api.ts`
- [ ] T022 [P] Crear la identidad en `sessionStorage` (clave `alp:session`, valor `{ code, playerId }`) con funciones `readSession`, `writeSession`, `clearSession` seguras en servidor, en `apps/web/src/lib/session.ts`, y un store Zustand que la expone en `apps/web/src/store/session-store.ts`
- [ ] T023 [P] Crear el diccionario de mensajes en español por `GameErrorCode` y por motivo de apodo inválido en `apps/web/src/lib/messages.ts`
- [ ] T024 Configurar `QueryClientProvider` y el layout raíz centrado y minimalista con `lang="es"` y la identidad visual propia (paleta y tipografía definidas con la skill `ui-components`, solo tokens de Tailwind) en `apps/web/src/app/layout.tsx` y `apps/web/src/app/providers.tsx`

**Checkpoint**: Base lista; las historias pueden empezar.

---

## Phase 3: User Story 1 - Crear una partida y esperar al rival (Priority: P1) 🎯 MVP

**Goal**: Crear una partida con un apodo y ver la pantalla de espera con código y botón para copiar el enlace.

**Independent Test**: Crear una partida con un apodo y comprobar la pantalla de espera con el código y que "Copiar enlace" copia un enlace válido (escenario 1 de [quickstart.md](./quickstart.md)).

### Tests for User Story 1

- [ ] T025 [P] [US1] Pruebas del servicio `createGame` (estado `waiting`, creador con rol `creator`, `playerId` UUID, código único con colisión simulada, apodo inválido → `NICKNAME_INVALID`) en `apps/api/src/games/games.service.spec.ts`
- [ ] T026 [P] [US1] Prueba e2e de `POST /api/games` (201 con `{ playerId, game }`, 400 con `code: "NICKNAME_INVALID"`) en `apps/api/test/create-game.e2e-spec.ts`
- [ ] T027 [P] [US1] Pruebas de `NicknameForm`, `WaitingRoom` y `CopyLinkButton` (estados loading, error, data; confirmación al copiar; respaldo con el enlace visible cuando `navigator.clipboard` no está disponible) en `apps/web/src/components/__tests__/waiting-room.test.tsx`

### Implementation for User Story 1

- [ ] T028 [US1] Crear `CreateGameDto` con `class-validator` (validador propio que invoca `validateNickname` de `@adivina/shared`) en `apps/api/src/games/dto/create-game.dto.ts`
- [ ] T029 [US1] Implementar `GamesService.createGame` (genera código y `playerId`, crea `Game` con `status: "waiting"`, `lastActivityAt` y rol `creator`; devuelve `GameView` sin ids ajenos) en `apps/api/src/games/games.service.ts`
- [ ] T030 [US1] Implementar `POST /api/games` en `apps/api/src/games/games.controller.ts` según [contracts/rest.md](./contracts/rest.md) (controlador delgado que delega en el servicio)
- [ ] T031 [P] [US1] Crear el hook `useCreateGame` (mutación de TanStack Query, guarda la sesión y redirige a `/partida/{code}`) en `apps/web/src/hooks/use-create-game.ts`
- [ ] T032 [P] [US1] Crear los componentes de presentación `NicknameForm` (validación inmediata con `validateNickname`, mensaje claro, `aria-invalid` y `aria-describedby`) y `CopyLinkButton` (copia con `navigator.clipboard`, confirmación visible con `aria-live`, respaldo con el enlace en un campo seleccionable) en `apps/web/src/components/nickname-form.tsx` y `apps/web/src/components/copy-link-button.tsx`
- [ ] T033 [US1] Crear la utilidad `buildInviteLink(origin, code)` en `apps/web/src/lib/utils.ts` y el componente `WaitingRoom` (código, enlace, botón y estado "esperando rival") en `apps/web/src/components/waiting-room.tsx`
- [ ] T034 [US1] Crear la página inicial con las dos tarjetas centradas (crear partida; el bloque de unirse con código llega en US2) en `apps/web/src/app/page.tsx`, y la ruta `apps/web/src/app/partida/[code]/page.tsx` mostrando `WaitingRoom` cuando la sesión es del creador y la partida está en `waiting`

**Checkpoint**: US1 funciona y se puede probar sola (MVP).

---

## Phase 4: User Story 2 - Unirse con enlace o código (Priority: P1)

**Goal**: Un segundo jugador se une por enlace o código; el creador lo ve aparecer sin recargar y ambos pasan a preparación.

**Independent Test**: Abrir el enlace en otra pestaña, escribir un apodo y verificar que ambas pantallas pasan a preparación y que el creador ve el apodo del rival en menos de 2 s (escenarios 2 y 3 de [quickstart.md](./quickstart.md)).

### Tests for User Story 2

- [ ] T035 [P] [US2] Pruebas del servicio `joinGame` (pasa a `preparing`, invitado con rol `guest`, normaliza el código, rejoin con `playerId` válido no ocupa otro lugar) en `apps/api/src/games/games.service.spec.ts`
- [ ] T036 [P] [US2] Prueba e2e de `POST /api/games/:code/join` y del evento `game:updated` recibido por el creador conectado por Socket.IO en menos de 2 s, según [contracts/realtime.md](./contracts/realtime.md), en `apps/api/test/join-game.e2e-spec.ts`
- [ ] T037 [P] [US2] Pruebas de `JoinForm`, `CodeInput` y `PreparationScreen` (loading, error, data; el código en minúsculas y con guion se acepta) en `apps/web/src/components/__tests__/join.test.tsx`

### Implementation for User Story 2

- [ ] T038 [US2] Crear `JoinGameDto` (mismo validador de apodo) en `apps/api/src/games/dto/join-game.dto.ts`
- [ ] T039 [US2] Implementar `GamesService.joinGame` de forma síncrona, sin `await` entre leer, decidir con `decideJoin` y escribir (atomicidad, R5 de [research.md](./research.md)): añade al invitado, pasa a `preparing` y cierra la sala (FR-005), y emite el cambio; rejoin devuelve la sesión existente; en `apps/api/src/games/games.service.ts`
- [ ] T040 [US2] Implementar `POST /api/games/:code/join` (lee `X-Player-Id` opcional) en `apps/api/src/games/games.controller.ts`
- [ ] T041 [US2] Implementar `GamesGateway` con Socket.IO: valida `auth { code, playerId }` en el handshake, une el socket a la sala `game:{code}`, emite `game:updated` con el `GameView` propio de cada receptor al conectar y en cada cambio, en `apps/api/src/games/games.gateway.ts`; el servicio notifica a la pasarela tras cada cambio
- [ ] T042 [P] [US2] Crear los hooks `useJoinGame` (mutación, guarda sesión) y `useGameSocket` (conecta con `socket.io-client`, escucha `game:updated`, actualiza la caché de TanStack Query y expone el estado de conexión) en `apps/web/src/hooks/use-join-game.ts` y `apps/web/src/hooks/use-game-socket.ts`
- [ ] T043 [P] [US2] Crear `CodeInput` (normaliza con `normalizeCode` al enviar) y `PreparationScreen` (muestra a ambos jugadores y el aviso de que la preparación es el destino final de esta feature, FR-016) en `apps/web/src/components/code-input.tsx` y `apps/web/src/components/preparation-screen.tsx`
- [ ] T044 [US2] Añadir a la página inicial el bloque "Unirme con un código" en `apps/web/src/app/page.tsx` y, en `apps/web/src/app/partida/[code]/page.tsx`, el flujo de unión por enlace (pide apodo si no hay sesión), la suscripción por socket del creador y el paso a `PreparationScreen` en ambas pestañas sin recargar

**Checkpoint**: US1 y US2 funcionan; el flujo feliz completo está disponible.

---

## Phase 5: User Story 3 - Rechazo claro de uniones inválidas (Priority: P2)

**Goal**: Mensajes claros para partida inexistente, completa, apodo repetido y partida caducada, con salida al inicio.

**Independent Test**: Intentar unirse con un código inventado, con el de una partida completa, con el apodo del creador y con una partida caducada (escenarios 4 y 7 de [quickstart.md](./quickstart.md)).

### Tests for User Story 3

- [ ] T045 [P] [US3] Pruebas del servicio (inexistente → `GAME_NOT_FOUND`, completa → `GAME_FULL`, apodo del creador con otra mayúscula o tilde → `NICKNAME_TAKEN`, dos `joinGame` lanzados en paralelo al último lugar aceptan solo a uno y nunca hay más de 2 jugadores, caducidad con temporizadores simulados) en `apps/api/src/games/games.service.spec.ts`
- [ ] T046 [P] [US3] Prueba e2e de 404, 409 `GAME_FULL` y 409 `NICKNAME_TAKEN` por REST y de que un `GET` o `join` a una partida caducada responde `GAME_NOT_FOUND` en `apps/api/test/join-errors.e2e-spec.ts`
- [ ] T047 [P] [US3] Pruebas de `ErrorScreen` (mensaje específico por `code`, botón de volver al inicio) y del error `NICKNAME_TAKEN` mostrado en el formulario en `apps/web/src/components/__tests__/error-screen.test.tsx`

### Implementation for User Story 3

- [ ] T048 [US3] Completar en `GamesService` el mapeo de `decideJoin` a las excepciones de `game-errors.ts` y la comprobación de caducidad en `getGame`/`joinGame`: una partida en `waiting` con `lastActivityAt` anterior a `GAME_WAITING_TTL_MS` se elimina y responde `GAME_NOT_FOUND` (FR-017), en `apps/api/src/games/games.service.ts`
- [ ] T049 [US3] Implementar el barrido de caducidad cada 60 s (proveedor con `OnModuleInit`/`OnModuleDestroy`, `setInterval`) que elimina partidas `waiting` sin actividad durante `GAME_WAITING_TTL_MS` y sin socket del creador conectado, y actualizar `lastActivityAt` en cada petición del creador y mientras su socket esté conectado, en `apps/api/src/games/games-expiry.service.ts` y `apps/api/src/games/games.gateway.ts`
- [ ] T050 [P] [US3] Crear `ErrorScreen` (mensajes en español por `GameErrorCode`, rol `alert`, botón "Volver al inicio") en `apps/web/src/components/error-screen.tsx`
- [ ] T051 [US3] Mostrar `ErrorScreen` en `apps/web/src/app/partida/[code]/page.tsx` para `GAME_NOT_FOUND` y `GAME_FULL`, y `NICKNAME_TAKEN` como error de campo en `NicknameForm` ("elige otro apodo") en `apps/web/src/components/nickname-form.tsx`

**Checkpoint**: US1–US3 funcionan; todos los rechazos son específicos y comprensibles.

---

## Phase 6: User Story 4 - Conservar la identidad al recargar (Priority: P2)

**Goal**: Recargar no cambia al jugador; dos pestañas son jugadores distintos; abandonar en preparación termina la partida con aviso al rival.

**Independent Test**: Recargar espera y preparación y mantener identidad; abrir el enlace en otra pestaña entra como jugador nuevo; cerrar una pestaña en preparación muestra al rival el aviso tras la gracia (escenarios 5 y 6 de [quickstart.md](./quickstart.md)).

### Tests for User Story 4

- [ ] T052 [P] [US4] Pruebas del servicio y la pasarela con temporizadores simulados: recarga dentro de `GAME_DISCONNECT_GRACE_MS` cancela la gracia; vencida la gracia en `preparing` la partida pasa a `ended` con `endReason: "player_left"` y se emite `game:updated`; en `waiting` la desconexión no termina la partida; `GET` con `X-Player-Id` ajeno → `NOT_A_PLAYER`, en `apps/api/src/games/games.service.spec.ts` y `apps/api/test/reconnect.e2e-spec.ts`
- [ ] T053 [P] [US4] Pruebas de `readSession`/`writeSession` y del hook `useGame` (recupera la partida con la sesión guardada; sin sesión muestra pedir apodo; dos sesiones independientes) en `apps/web/src/lib/__tests__/session.test.ts` y `apps/web/src/hooks/__tests__/use-game.test.tsx`

### Implementation for User Story 4

- [ ] T054 [US4] Implementar `GET /api/games/:code` (cabecera `X-Player-Id` obligatoria; 404 `GAME_NOT_FOUND`, 403 `NOT_A_PLAYER`) y `GamesService.getGameFor` en `apps/api/src/games/games.controller.ts` y `apps/api/src/games/games.service.ts`
- [ ] T055 [US4] Gestionar conexiones en `GamesGateway`: contar sockets por jugador; al caer el último en una partida `preparing` iniciar el temporizador de gracia (`GAME_DISCONNECT_GRACE_MS` vía `ConfigService`); al reconectar cancelarlo; al vencer, pasar a `ended` con `endReason: "player_left"`, cancelar temporizadores restantes y emitir `game:updated` (FR-018), en `apps/api/src/games/games.gateway.ts` y `apps/api/src/games/games.service.ts`
- [ ] T056 [P] [US4] Crear el hook `useGame` (consulta con TanStack Query usando la sesión de `sessionStorage`, se fusiona con las actualizaciones del socket; si el servidor responde 403/404 limpia la sesión) en `apps/web/src/hooks/use-game.ts`
- [ ] T057 [P] [US4] Crear `GameEndedScreen` (aviso "la partida terminó porque tu rival se fue", botón "Volver al inicio", `role="alert"`) y el indicador de conexión "Reconectando…" con `aria-live` en `apps/web/src/components/game-ended-screen.tsx` y `apps/web/src/components/connection-status.tsx`
- [ ] T058 [US4] Integrar en `apps/web/src/app/partida/[code]/page.tsx` la recuperación de sesión tras recargar (creador en `waiting`, jugadores en `preparing`), la entrada como jugador nuevo cuando la pestaña no tiene sesión para ese código, `GameEndedScreen` cuando `status === "ended"` y el indicador de conexión

**Checkpoint**: Las cuatro historias funcionan de forma independiente.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cierre de calidad, accesibilidad y validación end-to-end.

- [ ] T059 [P] Revisar accesibilidad de todas las pantallas (foco visible, orden de tabulación, roles y `aria-*`, contraste, uso solo de tokens de Tailwind, estados loading/empty/error/data de cada pantalla) en `apps/web/src/components/` y `apps/web/src/app/`
- [ ] T060 [P] Documentar en `README.md` cómo arrancar (`npm install`, `npm run dev`), las variables de entorno y el flujo de dos pestañas
- [ ] T061 Ejecutar `npm run lint`, `npx tsc --noEmit` y `npm run test` en la raíz y corregir cualquier fallo (constitución VIII)
- [ ] T062 Ejecutar los escenarios manuales de [quickstart.md](./quickstart.md) (1 a 7) con dos pestañas y registrar el resultado
- [ ] T063 Pasar el agente `qa-reviewer` sobre el diff de la feature y atender los hallazgos

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias. T001 → T002; T003 y T004 después de T001 y en paralelo entre sí; T005 después de T003 y T004; T006 en paralelo; T007 al final.
- **Foundational (Phase 2)**: depende de Setup y bloquea todas las historias. Dentro: T008–T010 en paralelo → T011 → T012–T014 → T015; T016–T018 en paralelo → T019 → T020; T021–T023 en paralelo → T024.
- **User Stories (Phase 3+)**: dependen de Foundational. US1 y US2 son P1; US3 y US4 son P2.
- **Polish (Phase 7)**: depende de las historias deseadas.

### User Story Dependencies

- **US1**: tras Foundational; sin dependencias de otras historias.
- **US2**: tras Foundational; reutiliza `GamesService`, `NicknameForm` y la ruta `/partida/[code]` de US1 (por eso se implementa después de US1 en el mismo archivo), pero se prueba por separado con una partida creada.
- **US3**: tras Foundational; extiende `GamesService` y la página de partida. Funciona sobre US1 y US2.
- **US4**: tras Foundational; extiende la pasarela de US2 con la gestión de conexiones.

### Within Each User Story

- Pruebas primero (deben fallar antes de implementar).
- DTO → servicio → controlador/pasarela en la API; hooks y componentes antes de la página.
- Las tareas que editan el mismo archivo (`games.service.ts`, `games.gateway.ts`, `page.tsx`) se hacen en secuencia, no en paralelo.

### Parallel Opportunities

- Fase 2: T008, T009, T010 juntos; T012 y T013 juntos; T016–T018 juntos; T021–T023 juntos.
- Cada historia: sus pruebas `[P]` juntas; hooks y componentes `[P]` juntos tras terminar la API correspondiente.
- API y web de una misma historia pueden avanzar a la vez una vez fijado el contrato.

---

## Parallel Example: User Story 1

```text
# Pruebas de US1 juntas:
Task: "Pruebas del servicio createGame en apps/api/src/games/games.service.spec.ts"
Task: "Prueba e2e de POST /api/games en apps/api/test/create-game.e2e-spec.ts"
Task: "Pruebas de NicknameForm, WaitingRoom y CopyLinkButton en apps/web/src/components/__tests__/waiting-room.test.tsx"

# Después, web de US1 en paralelo:
Task: "Hook useCreateGame en apps/web/src/hooks/use-create-game.ts"
Task: "NicknameForm y CopyLinkButton en apps/web/src/components/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Fase 1: Setup.
2. Fase 2: Foundational.
3. Fase 3: US1.
4. **PARAR Y VALIDAR**: probar crear una partida y copiar el enlace.

El MVP jugable de extremo a extremo es US1 + US2 (ambas P1): sin la unión no hay partida de dos jugadores.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 → validar → commit (`feat(api)`, `feat(web)`).
3. US2 → validar el flujo feliz completo de dos pestañas.
4. US3 → rechazos y caducidad.
5. US4 → recarga y abandono.
6. Polish → `qa-reviewer` y cierre.

---

## Notes

- Las tareas `[P]` tocan archivos distintos y no dependen de tareas incompletas.
- La etiqueta `[Story]` da trazabilidad con [spec.md](./spec.md); FR-017 está en US3 y FR-018 en US4.
- Hacer commit por tarea o grupo lógico con Conventional Commits.
- Evitar tareas vagas, conflictos de archivo y dependencias entre historias que rompan su independencia.
