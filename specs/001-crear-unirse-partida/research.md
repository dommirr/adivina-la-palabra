# Research: Crear y unirse a una partida

## R1. Identidad del jugador

- **Decision**: El servidor genera un `playerId` (UUID v4) al crear o unirse y lo devuelve al cliente. El cliente lo guarda en `sessionStorage` (`alp:session` = `{ code, playerId }`) y lo envía en la cabecera `X-Player-Id` y en el handshake del socket.
- **Rationale**: `sessionStorage` es por pestaña (FR-012) y sobrevive a la recarga (FR-011). Que lo genere el servidor evita colisiones y suplantación por ids elegidos por el cliente.
- **Alternatives**: id generado en el cliente (más simple, pero el servidor no controla su unicidad); `localStorage` (comparte identidad entre pestañas, viola FR-012); cookies (igual problema).

## R2. Código de partida

- **Decision**: 6 caracteres del alfabeto `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (sin `I`, `L`, `O`, `0`, `1`), generados con `crypto.randomInt`, con reintento si hay colisión. Se normaliza (mayúsculas, se quitan espacios y guiones) antes de buscar (edge case del spec).
- **Rationale**: 31^6 ≈ 887 millones de combinaciones; legible al dictar; adivinar un código ajeno es impracticable con decenas de partidas.
- **Alternatives**: 4 caracteres (colisiones y adivinación fáciles); UUID (no se puede dictar).

## R3. Enlace de invitación

- **Decision**: `/partida/{CODE}` en la web. El código es la única credencial de unión.
- **Rationale**: Ruta simple y compartible. Si la pestaña ya tiene una sesión para ese código, se devuelve a su partida (edge case de pertenencia).
- **Alternatives**: token aparte del código (complejidad sin beneficio: el código ya es el secreto compartido).

## R4. Tiempo real

- **Decision**: Socket.IO (ya previsto en `CLAUDE.md`). Tras REST, el cliente abre el socket con `{ code, playerId }` en el handshake y se une a la sala `game:{code}`. El servidor emite `game:updated` con la vista completa de la partida en cada cambio.
- **Rationale**: Satisface SC-003 (<2 s) sin sondeo. Enviar la vista completa (muy pequeña) evita estados parciales y simplifica el cliente.
- **Alternatives**: polling con TanStack Query (más latencia o más carga); SSE (Socket.IO ya se usará en el juego).

## R5. Atomicidad de la unión (FR-013)

- **Decision**: `GamesService.join` es síncrono en el hilo de Node: lee, decide con `decideJoin` (shared) y escribe sin `await` intermedio. Con un solo proceso esto garantiza que solo uno ocupa el último lugar. Se prueba con dos `join` lanzados en paralelo.
- **Rationale**: Es la forma más simple de cumplir SC-005 con repositorio en memoria. La interfaz `GameRepository` documenta que cualquier implementación futura debe ofrecer una operación de escritura atómica condicionada (compare-and-set).
- **Alternatives**: bloqueos/mutex explícitos (innecesarios en un solo proceso síncrono).

## R6. Caducidad de partidas en espera (FR-017: 30 min)

- **Decision**: `lastActivityAt` se actualiza en cada petición del creador y mientras su socket esté conectado. Un barrido cada 60 s (`setInterval` en un proveedor con `OnModuleDestroy`) elimina partidas en estado `waiting` con inactividad > 30 min y sin socket del creador conectado. Además, `GET`/`join` comprueban la caducidad al consultar. El plazo sale de `ConfigService` (`GAME_WAITING_TTL_MS`, por defecto 1 800 000).
- **Rationale**: El barrido evita fugas de memoria; la comprobación en consulta evita servir una partida caducada entre barridos. Una partida caducada responde `GAME_NOT_FOUND`.
- **Alternatives**: `setTimeout` por partida (más estado que limpiar); solo comprobación perezosa (fuga de memoria).

## R7. Abandono y periodo de gracia (FR-018)

- **Decision**: Cuando se cae el último socket de un jugador en una partida `preparing`, se inicia un temporizador de gracia de 10 s (`GAME_DISCONNECT_GRACE_MS`). Si el jugador vuelve a conectar (recarga) antes, se cancela. Si vence, la partida pasa a `ended` con `endReason: "player_left"` y se emite `game:updated`. En estado `waiting` una desconexión no termina la partida (se rige por la caducidad de R6).
- **Rationale**: Una recarga tarda menos de 10 s en reconectar. El valor es configurable y queda cubierto por prueba con temporizadores simulados.
- **Alternatives**: terminar al instante (una recarga acabaría la partida); gracia de 30 s (el rival espera demasiado el aviso).

## R8. Unicidad de apodo (FR-008)

- **Decision**: Se compara con una normalización sin tildes ni mayúsculas ni espacios en los extremos (`normalizeNickname`), igual que la regla de comparación del juego. Se muestra el apodo original.
- **Rationale**: Consistencia con la regla del juego y evita apodos visualmente idénticos (`Ana` / `ána`).
- **Alternatives**: solo mayúsculas (permitiría `Ana` y `Aná`).

## R9. Validación del apodo (FR-003)

- **Decision**: Recorte de espacios; longitud de 2 a 20 caracteres visibles contados como grafemas (`Intl.Segmenter`); sin caracteres de control. La regla vive en `shared` y la usan el formulario (mensaje inmediato) y el DTO del servidor (validador propio de class-validator que invoca la función compartida).
- **Rationale**: Una sola fuente de verdad (principio II) y mensajes iguales en cliente y servidor.
- **Alternatives**: regex en cada lado (duplicación).

## R10. Pruebas y herramientas

- **Decision**: Vitest en `shared`, `web` (con React Testing Library) y `api`: el CLI oficial de Nest 12 genera Vitest (y oxlint como linter), así que no se sustituyó por Jest. Pruebas e2e del flujo con `supertest` y `socket.io-client` contra una app Nest en memoria.
- **Rationale**: Cada paquete usa la herramienta con menos fricción; los tres comparten el comando raíz `npm run test`.
- **Alternatives**: Jest en todo (más configuración con ESM/Next).

## R11. Contrato REST y errores

- **Decision**: Errores con excepciones nativas de Nest y cuerpo `{ statusCode, error, message, code }`, donde `code` es un valor de `GameErrorCode` de `shared` (`GAME_NOT_FOUND` 404, `GAME_FULL` 409, `NICKNAME_TAKEN` 409, `NICKNAME_INVALID` 400, `NOT_A_PLAYER` 403). El cliente traduce `code` a texto en español.
- **Rationale**: El cliente decide el mensaje por un código estable, no por el texto del servidor (FR-006, FR-007, SC-004).
- **Alternatives**: depender del texto del mensaje (frágil).

## R12. Interfaz

- **Decision**: Pantalla inicial con dos tarjetas centradas (crear / unirse con código); `/partida/[code]` decide según el estado: pedir apodo (sin sesión), sala de espera (creador), preparación (2 jugadores), partida terminada (`ended`), error (inexistente/completa). Botón "Copiar enlace" usa `navigator.clipboard`, con respaldo que muestra el enlace en un campo seleccionable (edge case). Estados de conexión con `aria-live`. La identidad visual concreta (paleta y tipografía propia) se define con la skill `ui-components` al implementar.
- **Rationale**: Una sola ruta para el enlace simplifica los edge cases de recarga y pertenencia.
- **Alternatives**: rutas separadas por estado (más redirecciones y estados inconsistentes tras recargar).
