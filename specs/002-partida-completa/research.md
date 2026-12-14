# Research: Partida completa

Parte de las decisiones de la spec 001 ([research](../001-crear-unirse-partida/research.md)): identidad por pestaña con `X-Player-Id`, REST para acciones, Socket.IO que emite `game:updated` con una vista por receptor, servicio síncrono para la atomicidad, gracia de 10 s por abandono. Aquí solo se documenta lo nuevo o lo que cambia.

## R1. Normalización y comparación de palabras (FR-010, FR-003)

- **Decision**: `normalizeWord(input)` en `shared`: recorta, pasa a NFD, elimina solo el acento agudo (U+0301) y la diéresis (U+0308), vuelve a NFC y pasa a minúsculas con `toLocaleLowerCase('es')`. La tilde de la ñ (U+0303) se conserva, así que `ñ` sigue siendo distinta de `n`. `wordsEqual(a, b)` compara las formas normalizadas. La misma función decide si dos palabras de una cadena están repetidas.
- **Rationale**: `normalizeNickname` (001) elimina todos los diacríticos con `\p{Diacritic}` y convertiría `año` en `ano`, lo que viola FR-010. Una función separada y explícita evita reutilizarla por error.
- **Alternatives**: `localeCompare` con `sensitivity: 'base'` (trata `ñ` como `n` en algunos motores); quitar todos los diacríticos y luego restaurar la ñ (frágil).

## R2. Validación de palabras (FR-002)

- **Decision**: `validateWord(input)` recorta y normaliza a NFC; acepta solo `^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]{2,20}$` (cada letra es un carácter tras NFC). Motivos: `empty`, `too_short`, `too_long`, `invalid_chars`. `validateChain(words)` exige 5 palabras y añade `duplicate` por índice. Se guarda la palabra tal como la escribió el autor (recortada y en NFC).
- **Rationale**: Una lista cerrada de letras del español es simple de probar y de explicar en el mensaje. NFC garantiza que `á` escrita como `a` + acento cuente como una letra.
- **Alternatives**: `\p{L}` (aceptaría letras de otros alfabetos); diccionario (fuera de alcance).

## R3. Privacidad de la cadena del rival (FR-027, SC-003)

- **Decision**: El servidor nunca envía la cadena del rival. `buildBoardView` (función pura en `shared`) construye para cada jugador un tablero con: palabras ya adivinadas completas, la palabra actual como `length` más las letras visibles (inicial y pistas propias) y nada sobre las palabras posteriores, ni siquiera su longitud. Las dos cadenas completas solo se incluyen cuando la partida está en `finished`. Las pistas y el historial del rival no se incluyen nunca; del rival solo se envía `solved` (0 a 4) y si confirmó su cadena.
- **Rationale**: La vista ya se construye por receptor (001, `toGameView`), así que la difusión por socket no filtra nada. Que la regla sea una función pura permite probar con unidades que ningún campo filtra letras.
- **Alternatives**: cifrar en el cliente o enviar la palabra con un hash (la palabra se puede adivinar por fuerza bruta con un diccionario).

## R4. Campo de intento con letras fijas (FR-013, clarificación)

- **Decision**: Como las pistas se revelan de izquierda a derecha, las letras visibles son siempre un prefijo. El cliente muestra el prefijo en casillas fijas y un único `<input>` para el resto, con `maxLength` igual a las letras que faltan y filtrado a letras del español. El cliente envía la palabra completa (prefijo + resto). El servidor comprueba longitud, caracteres y que el prefijo coincida (normalizado) con lo visible; si no, responde `GUESS_INVALID` sin consumir el turno.
- **Rationale**: Un solo campo es más accesible (lector de pantalla y teclado móvil) que una casilla por letra. Validar en el servidor protege la regla aunque el cliente falle.
- **Alternatives**: una casilla `<input>` por letra (mala experiencia con lector de pantalla y autocorrector móvil).

## R5. Pista de letra (FR-014 a FR-017)

- **Decision**: El progreso de un jugador guarda `hints` (letras extra reveladas en la palabra actual). Visibles = `1 + hints`. `canRequestHint` es cierto si `1 + hints + 1 < length`, es decir, si tras revelar quedaría al menos una letra oculta. Al acertar, `hints` vuelve a 0.
- **Rationale**: Un contador basta porque el orden es fijo; la regla cubre la palabra de 2 letras (nunca hay pista).
- **Alternatives**: guardar posiciones reveladas (innecesario con orden fijo).

## R6. Acciones y concurrencia (FR-012, FR-028)

- **Decision**: Las acciones siguen por REST (contrato de la 001). Cada vista incluye `moveCount`, que se incrementa en cada acción de juego. Adivinar y pedir pista envían el `moveCount` que vio el cliente; si no coincide, el servidor responde `STALE_MOVE` sin cambios. El servicio aplica cada acción de forma síncrona (leer, decidir con la regla pura, escribir) sin `await`, como en la 001. La confirmación de cadena es idempotente: confirmar de nuevo responde `CHAIN_ALREADY_CONFIRMED` y el cliente lo trata como éxito.
- **Rationale**: El doble clic en "Adivinar" tras un acierto enviaría el mismo intento dos veces con el turno aún propio; `moveCount` lo detecta. Con un solo proceso, el servicio síncrono basta para que la segunda confirmación simultánea vea la primera e inicie la partida una sola vez.
- **Alternatives**: acciones por socket con acuse (mezcla dos canales para el mismo flujo); claves de idempotencia por petición (más estado en el servidor).

## R7. Reglas como transiciones puras (constitución VI)

- **Decision**: `packages/shared` expone funciones puras sobre el estado de juego que devuelven `{ ok: true, state }` o `{ ok: false, code }`: `confirmChain`, `startPlay(state, firstRole)`, `applyGuess`, `applyHint`, `proposeRematch`, `declineRematch`. El azar del sorteo no entra en `shared`: el servicio elige el primer jugador con `crypto.randomInt` y lo pasa como parámetro.
- **Rationale**: Las reglas quedan deterministas y probables sin simular temporizadores ni azar; el servicio solo orquesta repositorio, eventos y tiempo.
- **Alternatives**: lógica en `GamesService` (viola los principios II y VI).

## R8. Estados y fin de partida (FR-021 a FR-024, FR-026, FR-032)

- **Decision**: `GameStatus` pasa a `waiting | preparing | playing | finished | ended`. `finished` = hay ganador (se puede pedir revancha). `ended` = terminada sin ganador o cerrada, con `endReason`: `player_left` (001), `expired` (nuevo, FR-032) o `rematch_declined` (nuevo, clarificación). Un abandono en `finished` también pasa a `ended` con `player_left`, como pide el edge case de la spec. Al aceptar la revancha se vuelve a `preparing` con cadenas, progreso, historial y propuestas vacíos y `nextStarter` = quien perdió.
- **Rationale**: Separar `finished` de `ended` evita que la pantalla final confunda "hay ganador" con "se cerró"; reutiliza el aviso y la limpieza de 60 s de la 001.
- **Alternatives**: un solo `ended` con `winner` opcional (más condiciones en la interfaz).

## R9. Caducidad en todas las fases (FR-032)

- **Decision**: En `preparing`, `playing` y `finished`, `lastActivityAt` se actualiza solo con acciones de los jugadores (confirmar, adivinar, pista, revancha), no por tener el socket abierto. El barrido de 60 s de la 001 marca como `ended` (`expired`) las partidas con más de `GAME_IDLE_TTL_MS` (30 min por defecto) sin acción, emite `game:updated` y programa la eliminación a los 60 s. `waiting` mantiene su regla de la 001.
- **Rationale**: La clarificación habla de "ninguna acción"; con el socket como actividad, dos pestañas olvidadas abiertas no caducarían nunca.
- **Alternatives**: contar la conexión como actividad (no libera memoria); temporizador por partida (más estado).

## R10. Abandono en las nuevas fases (FR-026)

- **Decision**: La gracia de 10 s de la 001 se aplica a `preparing`, `playing` y `finished`. Si vence, la partida pasa a `ended` (`player_left`) y se cancela cualquier propuesta de revancha.
- **Rationale**: Misma regla para el jugador; solo se amplían los estados vigilados.
- **Alternatives**: ninguna razonable.

## R11. Tema claro y oscuro (FR-030)

- **Decision**: Preferencia en `localStorage` (`alp:theme` = `light` | `dark`); sin valor se sigue `prefers-color-scheme`. Un script en línea en `<head>` aplica `data-theme` al `<html>` antes de pintar (sin parpadeo); `<html suppressHydrationWarning>`. Los tokens de `@theme` se redefinen bajo `[data-theme="dark"]` y se declara `@custom-variant dark` para los pocos casos que lo necesiten. Botón de cambio con `aria-pressed` y texto accesible. Sin dependencias nuevas.
- **Rationale**: La identidad visual ya usa variables (`--color-paper`, etc.), así que basta con redefinirlas. `localStorage` (no `sessionStorage`) porque el tema debe recordarse entre pestañas y días.
- **Alternatives**: `next-themes` (dependencia nueva para algo pequeño); clases `dark:` en cada componente (duplicación).

## R12. Interfaz y accesibilidad (FR-018 a FR-020, FR-029, FR-031)

- **Decision**: Pantallas: preparación (5 campos con etiqueta "Palabra 1" a "Palabra 5", errores por campo con `aria-describedby`), espera tras confirmar, juego (indicador de turno, tablero, campo de intento, botón de pista, avance propio y del rival, historial) y final (resultado, las dos cadenas, revancha). Las palabras se muestran con `toLocaleUpperCase('es')`. Una región `aria-live="polite"` anuncia cambio de turno, acierto, fallo, pista y fin. El historial es una `<ol>` y cada entrada lleva texto ("Acierto", "Fallo", "Pista") más un icono `aria-hidden`. Diseño de una columna centrada que se ensancha en escritorio; objetivos táctiles de al menos 44 px. La lógica vive en hooks (`useChainForm`, `usePlayActions`, `useRematch`, `useTheme`, `useGameAnnouncements`).
- **Rationale**: Cumple los principios III y IV y los criterios SC-006 y SC-007 con los componentes base que ya existen (`Card`, `Button`, `Field`).
- **Alternatives**: animaciones de casillas tipo tablero (se pueden añadir después; no aportan a los requisitos).

## R13. Errores nuevos

- **Decision**: Nuevos `GameErrorCode`: `CHAIN_INVALID` (400, con `details` por palabra), `CHAIN_ALREADY_CONFIRMED` (409), `WRONG_PHASE` (409), `NOT_YOUR_TURN` (409), `STALE_MOVE` (409), `GUESS_INVALID` (400), `HINT_UNAVAILABLE` (409), `REMATCH_UNAVAILABLE` (409). `GameErrorBody` añade `details?` opcional. El cliente traduce el código a español como en la 001.
- **Rationale**: Códigos estables para mensajes y pruebas; el cliente no depende del texto del servidor.
- **Alternatives**: un único `INVALID_ACTION` (mensajes poco claros para el jugador).
