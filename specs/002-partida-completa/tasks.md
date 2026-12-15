---
description: "Lista de tareas de la spec 002: partida completa"
---

# Tasks: Partida completa

**Input**: Documentos de diseño en `/specs/002-partida-completa/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Incluidos. La constitución (VI) exige pruebas unitarias para las reglas puras, y el plan define pruebas de servicio, e2e y de componentes.

**Organization**: Tareas agrupadas por historia de usuario para implementar y probar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: Historia de usuario a la que pertenece (US1–US7)
- Las rutas son relativas a la raíz del repositorio

## Reglas que aplican a todas las tareas

- Antes de crear o modificar código en `apps/api`, cargar la skill `nestjs-backend`. Antes de crear componentes o páginas en `apps/web`, cargar la skill `ui-components`.
- Sin `any`; TypeScript con `strict: true`. Reglas del juego y validaciones solo en `packages/shared`.
- `api` y `web` consumen `shared` compilado: tras cambiar `shared`, ejecutar `npm run build:shared`.
- En `shared` y `api` los imports relativos llevan extensión `.js` (ESM).
- Sin dependencias nuevas. No tocar ningún `.env` real.
- Cada componente de React, idealmente de menos de 100 líneas, con la lógica en hooks o `utils.ts`; toda pantalla con estados de carga, vacío, error y datos.
- Conventional Commits con scope (`feat(shared)`, `feat(api)`, `feat(web)`). No hacer push sin que lo pidan.

---

## Phase 1: Setup

**Purpose**: Partir de un estado verde. No hay andamiaje nuevo: la estructura es la de la 001.

- [X] T001 Ejecutar `npm install`, `npm run build:shared`, `npm run lint`, `npm run typecheck` y `npm run test` desde la raíz y anotar cualquier fallo previo antes de cambiar código (`package.json`)
- [X] T002 [P] Añadir `GAME_IDLE_TTL_MS=1800000` en `apps/api/.env.example`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, normalización de palabras, errores, y ciclo de vida (abandono y caducidad) que usan todas las historias.

**⚠️ CRITICAL**: Ninguna historia empieza hasta terminar esta fase.

- [X] T003 Ampliar `packages/shared/src/types.ts` según [data-model.md](./data-model.md): `GameStatus` = `"waiting" | "preparing" | "playing" | "finished" | "ended"`; `EndReason` = `"player_left" | "expired" | "rematch_declined"`; `Player` + `chain: string[] | null`, `progress: { solved: number (0 a 4); hints: number }`, `history: HistoryEntry[]` (`{ kind: "hit" | "miss" | "hint"; text: string; wordNumber: number (2 a 5) }`); `Game` + `turn`, `winner`, `nextStarter` (`PlayerRole | null`), `rematchRequests: PlayerRole[]`, `moveCount: number`; `GameView` + `moveCount`, `preparation`, `play`, `result` (cada uno `| null`) con los tipos `PreparationView`, `PlayView`, `BoardView` y `ResultView`; `GameErrorCode` + `CHAIN_INVALID`, `CHAIN_ALREADY_CONFIRMED`, `WRONG_PHASE`, `NOT_YOUR_TURN`, `STALE_MOVE`, `GUESS_INVALID`, `HINT_UNAVAILABLE`, `REMATCH_UNAVAILABLE`; `GameErrorBody.details?: { index: number; reason: ChainErrorReason }[]`; tipos de petición `ConfirmChainRequest { words: string[] }`, `GuessRequest { guess: string; moveCount: number }`, `MoveRequest { moveCount: number }`
- [X] T004 Mantener el proyecto compilando tras T003: inicializar los campos nuevos de `Game` y `Player` en `apps/api/src/games/games.service.ts` (y en los objetos de prueba de `packages/shared/src/join.test.ts`); devolver `moveCount` y `preparation/play/result: null` en `apps/api/src/games/game-view.ts`; añadir los mensajes en español de los 8 códigos nuevos en `apps/api/src/games/game-errors.ts` (con sus excepciones nativas y estados HTTP de [contracts/rest.md](./contracts/rest.md): 400 `CHAIN_INVALID` y `GUESS_INVALID`; 409 el resto; `gameError` acepta `details`) y en `apps/web/src/lib/messages.ts`; anuncios para `playing` y `finished` en `apps/web/src/components/status-announcer.tsx`
- [X] T005 [P] Implementar `normalizeWord` y `wordsEqual` en `packages/shared/src/word.ts`: recortar, NFD, quitar solo U+0301 (acento agudo) y U+0308 (diéresis), volver a NFC, `toLocaleLowerCase('es')`; la ñ se conserva (`año` ≠ `ano`). No reutilizar `normalizeNickname`
- [X] T006 [P] Pruebas de `normalizeWord`/`wordsEqual` (mayúsculas, tildes, diéresis, `ñ` ≠ `n`, forma NFD de entrada) en `packages/shared/src/word.test.ts`
- [X] T007 [P] Añadir `isIdleExpired(game, now, ttlMs)` en `packages/shared/src/lifecycle.ts` (cierto solo en `preparing`, `playing` y `finished` cuando `now - lastActivityAt > ttlMs`) con pruebas en `packages/shared/src/lifecycle.test.ts`
- [X] T008 Exportar los módulos nuevos desde `packages/shared/src/index.ts`
- [X] T009 En `apps/api/src/games/games.service.ts`: (a) `touchIfCreator` solo actualiza `lastActivityAt` si `status === "waiting"` (en las demás fases solo cuentan las acciones, FR-032); (b) la gracia por desconexión (`onPlayerDisconnected`, `endIfStillAway`) se aplica en `preparing`, `playing` y `finished`, y al terminar pone `ended`, `player_left`, `turn = null`, `winner = null`, `rematchRequests = []` (FR-026); (c) las partidas sin acciones más de `GAME_IDLE_TTL_MS` (ConfigService, defecto 1800000) pasan a `ended` con `endReason = "expired"`, emiten `game:updated` y se eliminan a los 60 s, tanto en `sweepExpired` como al consultar (FR-032)
- [X] T010 Pruebas del servicio con temporizadores simulados para T009 (abandono en `playing` y `finished`, recarga dentro de la gracia, caducidad `expired`, el socket conectado no evita la caducidad fuera de `waiting`, `GET` no renueva actividad) en `apps/api/src/games/games.service.spec.ts`
- [X] T011 [P] Mostrar en `apps/web/src/components/game-ended-screen.tsx` un mensaje por `endReason` (abandono propio o del rival, `expired`, `rematch_declined`) recibiendo `endReason` y `endedBy` desde `apps/web/src/components/game-screen.tsx`, con prueba en `apps/web/src/components/__tests__/game-ended-screen.test.tsx`
- [X] T012 En `apps/api/src/games/games.controller.ts` quitar el `ValidationPipe` de clase (hoy convierte cualquier error en `NICKNAME_INVALID`) y aplicarlo por manejador, de modo que `create` y `join` conserven `NICKNAME_INVALID` y los endpoints nuevos usen su propio código

**Checkpoint**: `lint`, `typecheck` y `test` en verde; la 001 sigue funcionando.

---

## Phase 3: User Story 1 - Escribir la cadena secreta (Priority: P1) 🎯 MVP

**Goal**: Cada jugador confirma en secreto 5 palabras; al confirmar ambos, empieza la partida y se sortea el turno.

**Independent Test**: En dos pestañas, confirmar una cadena en cada una; la primera ve la espera sin ver palabras ajenas; al confirmar la segunda, ambas pasan a `playing` y una tiene el turno.

- [X] T013 [P] [US1] Añadir `validateWord` y `validateChain` en `packages/shared/src/word.ts`: recortar y NFC; aceptar solo `^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]{2,20}$`; motivos `empty`, `too_short`, `too_long`, `invalid_chars`; `validateChain` exige exactamente 5 palabras y marca `duplicate` por índice usando `wordsEqual`; devuelve las palabras tal como se escribieron (recortadas, NFC). Pruebas en `packages/shared/src/word.test.ts` (límites 2/20, espacios, números, signos, repetidas que solo difieren en tildes)
- [X] T014 [P] [US1] Implementar `confirmChain(game, role, words)` y `startPlay(game, firstRole)` en `packages/shared/src/play.ts` como transiciones puras que devuelven `{ ok: true, state } | { ok: false, code }`: `WRONG_PHASE` fuera de `preparing`, `CHAIN_ALREADY_CONFIRMED` sin cambiar la cadena, `CHAIN_INVALID` con `details`; `startPlay` solo con las dos cadenas confirmadas, pone `playing` y `turn = firstRole`. Pruebas en `packages/shared/src/play.test.ts`
- [X] T015 [P] [US1] Implementar `buildPreparationView(game, role)` en `packages/shared/src/views.ts` (`{ myChain, rivalConfirmed }`, nunca la cadena del rival) con prueba en `packages/shared/src/views.test.ts`; exportar `play.ts` y `views.ts` en `packages/shared/src/index.ts`
- [X] T016 [US1] Crear `apps/api/src/games/dto/confirm-chain.dto.ts` (`words`: array de strings; la validación semántica es de `shared`), añadir `confirmChain` a `apps/api/src/games/games.service.ts` (síncrono, actualiza `lastActivityAt` y `moveCount`; si quedan las dos confirmadas llama a `startPlay` con `nextStarter` o, si es `null`, un sorteo con `crypto.randomInt` inyectable en pruebas; emite `game:updated`), `PUT /games/:code/chain` en `apps/api/src/games/games.controller.ts` (exige `X-Player-Id`, `NOT_A_PLAYER` si no pertenece) y componer `preparation` en `apps/api/src/games/game-view.ts`
- [X] T017 [US1] Pruebas de servicio (confirmaciones simultáneas inician una sola vez, sorteo inyectado, segunda confirmación `CHAIN_ALREADY_CONFIRMED`) en `apps/api/src/games/games.service.spec.ts` y e2e de `PUT /chain` sin filtrar la cadena del rival en `apps/api/test/games.e2e-spec.ts`
- [X] T018 [P] [US1] Añadir `confirmChain(code, playerId, words)` en `apps/web/src/lib/api.ts` y el hook `apps/web/src/hooks/use-chain-form.ts` (5 valores, errores por índice con `validateChain` y con `details` del servidor, mutación que actualiza `["game", code]`, `CHAIN_ALREADY_CONFIRMED` se trata como éxito recargando la vista); textos de motivos en `apps/web/src/lib/messages.ts`
- [X] T019 [US1] Crear `apps/web/src/components/chain-form.tsx` (campos "Palabra 1" a "Palabra 5", aviso de que la 1 la verá completa el rival, error junto a cada campo con `aria-describedby`, botón "Confirmar palabras") y `apps/web/src/components/chain-waiting.tsx` (cadena propia en solo lectura en mayúsculas y "Esperando a que {rival} confirme…"); reemplazar el contenido de `apps/web/src/components/preparation-screen.tsx` para elegir entre ambos, pasando `code` y `playerId` desde `apps/web/src/components/game-screen.tsx`
- [X] T020 [US1] Pruebas de `chain-form` y `chain-waiting` (errores por campo, envío, carga, error del servidor, solo lectura) en `apps/web/src/components/__tests__/preparation.test.tsx`

**Checkpoint**: La US1 funciona y es probable por sí sola.

---

## Phase 4: User Story 2 - Adivinar la cadena del rival por turnos (Priority: P1) 🎯 MVP

**Goal**: Turnos con acierto y fallo hasta que un jugador adivina las 4 palabras ocultas.

**Independent Test**: Jugar en dos pestañas alternando aciertos y fallos hasta que gane uno.

- [X] T021 [P] [US2] Crear `packages/shared/src/hint.ts` con `visiblePrefix(word, hints)` (primeras `1 + hints` letras) y `checkGuessShape(word, hints, guess)` (misma longitud, solo letras del español, prefijo visible igual según `normalizeWord`), con pruebas en `packages/shared/src/hint.test.ts`
- [X] T022 [US2] Añadir `applyGuess(game, role, guess, moveCount)` en `packages/shared/src/play.ts`: comprueba en orden `WRONG_PHASE`, `NOT_YOUR_TURN`, `STALE_MOVE`, `GUESS_INVALID` (sin cambiar nada); la palabra actual es `rivalChain[solved + 1]`; acierto: `solved + 1`, `hints = 0`, historial `hit`, turno intacto y, si `solved = 4`, `finished`, `winner = role`, `turn = null`; fallo: historial `miss` y turno al rival; `moveCount + 1`. Pruebas en `packages/shared/src/play.test.ts` (tildes, `ñ`, cuarta palabra, fuera de turno, doble envío)
- [X] T023 [US2] Añadir `buildPlayView(game, role)` en `packages/shared/src/views.ts`: `turn` `me|rival|null`; `board` = `{ total: 5, revealed: rivalChain.slice(0, solved + 1), current: { number: solved + 2, length, visible } | null }` (null con `solved = 4`); `mySolved`, `rivalSolved`, `history` solo propio, `canHint: false` y `hintBlockedReason: null` (se completan en US3). Pruebas en `packages/shared/src/views.test.ts` de que ni la vista serializada ni sus campos contienen palabras ocultas, sus longitudes posteriores ni historial del rival (FR-027)
- [X] T024 [US2] Crear `apps/api/src/games/dto/guess.dto.ts` (`guess`: string; `moveCount`: entero ≥ 0; si falla la forma, `GUESS_INVALID`), `guess` en `apps/api/src/games/games.service.ts` (síncrono, actualiza `lastActivityAt`, emite `game:updated`), `POST /games/:code/guess` (200) en `apps/api/src/games/games.controller.ts` y componer `play` en `apps/api/src/games/game-view.ts` para `playing` y `finished`
- [X] T025 [US2] Pruebas de servicio en `apps/api/src/games/games.service.spec.ts` y e2e en `apps/api/test/games.e2e-spec.ts`: partida completa hasta `finished`, códigos `NOT_YOUR_TURN`, `STALE_MOVE`, `GUESS_INVALID`, y ningún payload REST ni de socket del jugador contiene palabras ocultas del rival (SC-003)
- [X] T026 [P] [US2] Añadir `sendGuess` en `apps/web/src/lib/api.ts` y el hook `apps/web/src/hooks/use-play-actions.ts` (resto escrito filtrado a letras del español con `maxLength` = letras que faltan, envía `visible + resto` con `moveCount`, bloquea mientras envía, `GUESS_INVALID` muestra aviso, `STALE_MOVE`/`NOT_YOUR_TURN` recargan la vista)
- [X] T027 [P] [US2] Crear `apps/web/src/components/board.tsx` (palabras reveladas en mayúsculas con `toLocaleUpperCase("es")` y palabra actual como inicial más un hueco por letra, con texto alternativo para lector de pantalla) y `apps/web/src/components/turn-indicator.tsx` ("Tu turno" / "Turno de {rival}")
- [X] T028 [US2] Crear `apps/web/src/components/guess-form.tsx` (prefijo fijo no editable más un solo `<input>` para el resto, botón "Adivinar", desactivado fuera de turno con explicación, objetivos táctiles de al menos 44 px) y `apps/web/src/components/play-screen.tsx`; en `apps/web/src/components/game-screen.tsx` mostrar `play-screen` en `playing` y, en `finished`, un mensaje provisional de ganador (se completa en US5)
- [X] T029 [US2] Pruebas de tablero, campo de intento y pantalla de juego en `apps/web/src/components/__tests__/play.test.tsx`

**Checkpoint**: MVP: partida jugable de principio a fin.

---

## Phase 5: User Story 3 - Pedir la siguiente letra (Priority: P2)

**Goal**: Pedir una letra cuesta el turno; solo la ve quien la pide.

**Independent Test**: Pedir pista, comprobar el cambio de turno, que solo la ve quien la pidió y que persiste.

- [X] T030 [US3] Añadir `canRequestHint(word, hints)` (`1 + hints + 1 < length`) en `packages/shared/src/hint.ts` y `applyHint(game, role, moveCount)` en `packages/shared/src/play.ts` (`WRONG_PHASE`, `NOT_YOUR_TURN`, `STALE_MOVE`, `HINT_UNAVAILABLE`; `hints + 1`, historial `hint` con la letra revelada, turno al rival, `moveCount + 1`); completar `canHint` y `hintBlockedReason` (`"last_letter" | "not_your_turn" | null`) en `packages/shared/src/views.ts`; pruebas en `hint.test.ts`, `play.test.ts` y `views.test.ts` (longitudes 2, 3 y 20; el rival no ve la letra)
- [X] T031 [US3] Crear `apps/api/src/games/dto/move.dto.ts` (`moveCount`: entero ≥ 0), `hint` en `apps/api/src/games/games.service.ts` y `POST /games/:code/hint` (200) en `apps/api/src/games/games.controller.ts`, con pruebas en `games.service.spec.ts` y `apps/api/test/games.e2e-spec.ts`
- [X] T032 [US3] Añadir `requestHint` en `apps/web/src/lib/api.ts`, la acción de pista en `apps/web/src/hooks/use-play-actions.ts` (bloquea el doble envío), crear `apps/web/src/components/hint-button.tsx` ("Pedir letra", avisa que se pierde el turno, deshabilitado mostrando el motivo) e integrarlo en `play-screen.tsx`; pruebas en `apps/web/src/components/__tests__/play.test.tsx`

**Checkpoint**: US1 a US3 funcionan.

---

## Phase 6: User Story 4 - Ver turno, avance e historial (Priority: P2)

**Goal**: Turno, avance propio y del rival e historial propio, accesibles.

**Independent Test**: Jugar con aciertos, fallos y pistas y revisar ambas pantallas con lector de pantalla y sin color.

- [X] T033 [P] [US4] Crear `apps/web/src/components/progress-summary.tsx` ("Tú: n de 4" y "{rival}: n de 4")
- [X] T034 [P] [US4] Crear `apps/web/src/components/history-list.tsx` (`<ol>` en orden; cada entrada con etiqueta "Acierto", "Fallo" o "Pista", icono `aria-hidden`, palabra o letra en mayúsculas y número de palabra; estado vacío "Aún no has jugado")
- [X] T035 [US4] Crear `apps/web/src/hooks/use-game-announcements.ts` (anuncia cambio de turno, acierto, fallo, pista, avance del rival y fin a partir de la diferencia entre vistas) y conectarlo a una región `aria-live="polite"` en `apps/web/src/components/status-announcer.tsx`; integrar T033 y T034 en `play-screen.tsx`
- [X] T036 [US4] Pruebas de historial, avance y anuncios en `apps/web/src/components/__tests__/play-info.test.tsx`

**Checkpoint**: US1 a US4 funcionan.

---

## Phase 7: User Story 5 - Fin de partida y revancha (Priority: P2)

**Goal**: Ganador y cadenas completas; revancha con aceptar o rechazar.

**Independent Test**: Terminar, proponer, aceptar (vuelven a preparación vacía y empieza quien perdió) y, en otra partida, rechazar.

- [X] T037 [P] [US5] Crear `packages/shared/src/rematch.ts` con `proposeRematch(game, role)` (`WRONG_PHASE` fuera de `finished`; idempotente; con las dos propuestas reinicia a `preparing` con cadenas, progreso, historial y propuestas vacíos, `winner = null`, `turn = null`, `nextStarter` = perdedor; `moveCount` no se reinicia) y `declineRematch(game, role)` (`REMATCH_UNAVAILABLE` sin propuesta del rival; pasa a `ended`, `rematch_declined`, `leftRole = role`, `winner = null`); pruebas en `packages/shared/src/rematch.test.ts` (incluida la propuesta simultánea); exportar en `index.ts`
- [X] T038 [P] [US5] Añadir `buildResultView(game, role)` en `packages/shared/src/views.ts` (`winner: "me" | "rival"`, `myChain`, `rivalChain`, `rematch: { me, rival }`; solo en `finished`) con pruebas en `views.test.ts`
- [X] T039 [US5] Añadir `rematch` y `declineRematch` en `apps/api/src/games/games.service.ts` (actualizan `lastActivityAt`; al rechazar programan la eliminación a 60 s), `POST /games/:code/rematch` y `/rematch/decline` (200) en `apps/api/src/games/games.controller.ts` y componer `result` en `apps/api/src/games/game-view.ts`; pruebas en `games.service.spec.ts` y `apps/api/test/games.e2e-spec.ts` (revancha completa con `nextStarter`, rechazo y abandono con revancha propuesta)
- [X] T040 [US5] Añadir las llamadas en `apps/web/src/lib/api.ts` y el hook `apps/web/src/hooks/use-rematch.ts` (al rechazar, limpia la sesión y navega a `/`)
- [X] T041 [US5] Crear `apps/web/src/components/result-screen.tsx`, `chains-reveal.tsx` (las dos cadenas en mayúsculas) y `rematch-controls.tsx` ("Proponer revancha", "Esperando respuesta…", "Aceptar", "Rechazar", "Volver al inicio") y sustituir el mensaje provisional en `game-screen.tsx`; al volver a `preparing`, limpiar el estado local de `use-chain-form` y `use-play-actions`
- [X] T042 [US5] Pruebas de resultado y revancha en `apps/web/src/components/__tests__/result.test.tsx`

**Checkpoint**: Ciclo completo con revancha.

---

## Phase 8: User Story 6 - Recargar sin perder la partida (Priority: P2)

**Goal**: Al recargar se vuelve al mismo estado en cualquier fase.

**Independent Test**: Recargar en preparación, juego y final.

- [X] T043 [US6] Añadir en `apps/api/test/games.e2e-spec.ts` pruebas de `GET /games/:code` y reconexión de socket en `preparing` (antes y después de confirmar), `playing` (con pistas e historial) y `finished`, comparando la vista antes y después; corregir en `apps/api/src/games/` lo que falle
- [X] T044 [US6] Verificar en `apps/web/src/hooks/use-game.ts` y `use-game-socket.ts` que tras recargar o reconectar la vista se restaura en cada fase (incluida `ended`), con pruebas en `apps/web/src/hooks/__tests__/use-game.test.tsx`

**Checkpoint**: Las recargas no pierden nada.

---

## Phase 9: User Story 7 - Tema claro y oscuro (Priority: P3)

**Goal**: Cambiar de tema y recordarlo en el navegador.

**Independent Test**: Cambiar el tema, recargar y abrir otra partida; sin preferencia guardada sigue al sistema.

- [X] T045 [P] [US7] Redefinir los tokens de `@theme` (`paper`, `surface`, `ink`, `muted`, `line`, `accent`, `accent-hover`, `accent-soft`, `danger`, `danger-soft`, `success`) bajo `[data-theme="dark"]` y en `prefers-color-scheme: dark` sin preferencia, con `@custom-variant dark`, en `apps/web/src/app/globals.css`, comprobando contraste AA
- [X] T046 [P] [US7] Crear `apps/web/src/lib/theme.ts` (clave `localStorage` `alp:theme` = `light` | `dark`, tolerante a almacenamiento no disponible) y `apps/web/src/hooks/use-theme.ts`
- [X] T047 [US7] Crear `apps/web/src/components/theme-toggle.tsx` (botón con `aria-pressed` y texto accesible) e integrarlo en `apps/web/src/app/layout.tsx`, con script en línea en `<head>` que aplique `data-theme` antes de pintar y `suppressHydrationWarning` en `<html>`; consultar antes la documentación local de Next que indica `apps/web/AGENTS.md`
- [X] T048 [US7] Pruebas del tema (elección guardada, preferencia del sistema, sin `localStorage`) en `apps/web/src/components/__tests__/theme-toggle.test.tsx`

**Checkpoint**: Todas las historias completas.

---

## Phase 10: Polish & Cross-Cutting Concerns

- [X] T049 [P] Actualizar `README.md` (cómo se juega, `GAME_IDLE_TTL_MS`) y el texto `tagline` de `apps/web/src/lib/messages.ts` si hace falta
- [X] T050 Revisar móvil (360 px) y escritorio, navegación solo con teclado y gestión del foco al cambiar de pantalla en `apps/web/src/components/` (FR-031, SC-007)
- [X] T051 Recorrer los 17 escenarios de `specs/002-partida-completa/quickstart.md` y anotar los resultados
- [X] T052 Ejecutar `npm run lint`, `npm run typecheck` y `npm run test` sin errores (constitución VIII)
- [X] T053 Pasar el agente `qa-reviewer` sobre el diff contra `master` y corregir lo que confirme (CLAUDE.md)

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (1) → Foundational (2) → historias. Polish (10) al final.

### User Story Dependencies

- **US1 (P1)**: solo depende de Foundational.
- **US2 (P1)**: depende de US1 (necesita cadenas confirmadas).
- **US3 (P2)**: depende de US2.
- **US4 (P2)**: depende de US2; las entradas de pista requieren US3.
- **US5 (P2)**: depende de US2.
- **US6 (P2)**: depende de US1 a US5 para verificar todas las fases.
- **US7 (P3)**: independiente; puede hacerse tras Setup.

### Within Each User Story

Regla en `shared` con sus pruebas → API (DTO, servicio, controlador) → web (api, hook, componentes, pruebas). Las tareas sobre `play.ts`, `views.ts`, `games.service.ts`, `games.controller.ts`, `game-view.ts`, `api.ts` y `game-screen.tsx` son secuenciales entre sí.

## Parallel Examples

```text
Foundational: T005, T006, T007
US1: T013, T014 (tras T013 si usa validateChain), T015, T018
US2: T021, T026, T027
US4: T033, T034
US5: T037, T038
US7: T045, T046 (en paralelo con cualquier historia)
```

## Implementation Strategy

### MVP

El mínimo jugable es **Setup + Foundational + US1 + US2** (T001 a T029). US1 sola deja escribir cadenas, pero no hay juego hasta US2. Detenerse ahí y validar en dos pestañas.

### Incremental Delivery

US3 (pista) → US4 (información) → US5 (revancha) → US6 (recarga) → US7 (tema) → Polish. Un commit por fase o por grupo lógico; validar en cada checkpoint.
