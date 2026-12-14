# Data Model: Partida completa

Amplía el modelo de la [spec 001](../001-crear-unirse-partida/data-model.md). Los tipos viven en `packages/shared/src/types.ts`; el almacenamiento sigue en memoria tras `GameRepository`, sin cambios en la interfaz.

## Game (Partida): campos nuevos o modificados

| Campo | Tipo | Notas |
|---|---|---|
| `status` | `"waiting" \| "preparing" \| "playing" \| "finished" \| "ended"` | Se añaden `playing` y `finished` (ver transiciones) |
| `endReason` | `"player_left" \| "expired" \| "rematch_declined" \| null` | Solo con `status = "ended"` |
| `leftRole` | `PlayerRole \| null` | Quién abandonó o rechazó la revancha |
| `turn` | `PlayerRole \| null` | Quién juega; solo con `status = "playing"` |
| `winner` | `PlayerRole \| null` | Solo con `status = "finished"` |
| `nextStarter` | `PlayerRole \| null` | Quién empieza la próxima partida; lo fija la revancha (quien perdió). `null` = sorteo |
| `rematchRequests` | `PlayerRole[]` | Quién propuso revancha; 2 elementos = aceptada |
| `moveCount` | `number` | Sube en cada acción de juego (FR-028) |
| `lastActivityAt` | `number` | En `preparing`/`playing`/`finished` solo cambia con acciones (FR-032) |

## Player (Jugador): campos nuevos

| Campo | Tipo | Notas |
|---|---|---|
| `chain` | `string[] \| null` | Su cadena: 5 palabras tal como las escribió (recortadas, NFC). `null` hasta confirmar. Inmutable tras confirmar (FR-004) |
| `progress` | `GuessProgress` | Su avance sobre la cadena **del rival** |
| `history` | `HistoryEntry[]` | Sus intentos y pistas, en orden |

### GuessProgress

| Campo | Tipo | Notas |
|---|---|---|
| `solved` | `number` (0 a 4) | Palabras ocultas adivinadas. La palabra actual es `rivalChain[solved + 1]` |
| `hints` | `number` | Letras extra reveladas en la palabra actual (además de la inicial). Vuelve a 0 al acertar |

### HistoryEntry

| Campo | Tipo | Notas |
|---|---|---|
| `kind` | `"hit" \| "miss" \| "hint"` | Acierto, fallo o pista (FR-020) |
| `text` | `string` | Palabra intentada (`hit`/`miss`) o letra revelada (`hint`) |
| `wordNumber` | `number` (2 a 5) | Posición de la palabra del rival a la que se refiere |

## GameView (vista enviada a cada jugador)

Mantiene los campos de la 001 (`code`, `status`, `endReason`, `endedBy`, `players`, `me`) y añade:

| Campo | Tipo | Notas |
|---|---|---|
| `moveCount` | `number` | Se envía de vuelta en adivinar y pista |
| `preparation` | `{ myChain: string[] \| null; rivalConfirmed: boolean } \| null` | En `preparing`. Incluye la cadena propia, nunca la del rival |
| `play` | `PlayView \| null` | En `playing` y `finished` |
| `result` | `ResultView \| null` | Solo en `finished` |

### PlayView

| Campo | Tipo | Notas |
|---|---|---|
| `turn` | `"me" \| "rival" \| null` | |
| `board` | `BoardView` | Tablero propio sobre la cadena del rival |
| `mySolved` | `number` | 0 a 4 |
| `rivalSolved` | `number` | 0 a 4; sin letras ni pistas (FR-019) |
| `history` | `HistoryEntry[]` | Solo el propio |
| `canHint` | `boolean` | Calculado con `canRequestHint`; falso fuera de turno |
| `hintBlockedReason` | `"last_letter" \| "not_your_turn" \| null` | Para explicar por qué no hay pista (FR-017) |

### BoardView (privacidad, FR-027)

| Campo | Tipo | Notas |
|---|---|---|
| `total` | `5` | |
| `revealed` | `string[]` | Primera palabra y las ya adivinadas, completas |
| `current` | `{ number: number; length: number; visible: string } \| null` | `visible` = prefijo conocido (inicial + pistas). `null` cuando ya se adivinaron las 4 |

Las palabras posteriores a la actual no se envían de ninguna forma (ni longitud).

### ResultView

| Campo | Tipo | Notas |
|---|---|---|
| `winner` | `"me" \| "rival"` | |
| `myChain` | `string[]` | |
| `rivalChain` | `string[]` | Solo aquí se envía la cadena completa del rival |
| `rematch` | `{ me: boolean; rival: boolean }` | Quién propuso revancha |

## Reglas puras (en `shared`, con pruebas unitarias)

- `normalizeWord(input)`, `wordsEqual(a, b)`: comparación sin mayúsculas, tildes ni diéresis; la ñ se conserva (R1).
- `validateWord(input)`: `{ ok: true, word } | { ok: false, reason }` con `empty`, `too_short`, `too_long`, `invalid_chars` (R2).
- `validateChain(words)`: errores por índice, incluido `duplicate`.
- `visiblePrefix(word, hints)`, `canRequestHint(word, hints)`: `1 + hints + 1 < length` (R5).
- `checkGuessShape(word, hints, guess)`: longitud, caracteres y prefijo visible; si falla, `GUESS_INVALID` sin consumir turno.
- Transiciones (R7), todas `(state, ...) → { ok: true, state } | { ok: false, code }`:
  - `confirmChain(state, role, words)`: valida, guarda; no cambia el estado si ya estaba confirmada.
  - `startPlay(state, firstRole)`: cuando las dos cadenas están confirmadas; pasa a `playing`.
  - `applyGuess(state, role, guess, moveCount)`: acierto (sigue el turno; si `solved = 4`, `finished` y `winner`) o fallo (pasa el turno).
  - `applyHint(state, role, moveCount)`: suma una pista, registra la letra y pasa el turno.
  - `proposeRematch(state, role)`: añade la propuesta; con las dos, reinicia a `preparing` con `nextStarter` = perdedor.
  - `declineRematch(state, role)`: pasa a `ended` (`rematch_declined`).
- `buildPlayView(state, role)`, `buildResultView(state, role)`: vistas por jugador (R3).

## Transiciones de estado

```text
waiting ──(2.º jugador)──▶ preparing ──(ambas cadenas confirmadas)──▶ playing ──(alguien adivina las 4)──▶ finished
                              ▲                                                                            │
                              └──────────────────────(revancha aceptada)───────────────────────────────────┘

preparing / playing / finished ──(abandono tras gracia)──────────▶ ended (player_left)
preparing / playing / finished ──(30 min sin acciones)───────────▶ ended (expired)
finished ──(revancha rechazada)──────────────────────────────────▶ ended (rematch_declined)
```

- `preparing → playing`: el primer turno es `nextStarter` si existe; si no, sorteo hecho por el servicio.
- `playing`: solo el jugador con `turn` puede adivinar o pedir pista (FR-012).
- `ended` sigue siendo terminal: se elimina a los 60 s, como en la 001.
- Invariantes: `chain` confirmada nunca cambia hasta la revancha; `0 ≤ solved ≤ 4`; `canRequestHint` nunca permite revelar la última letra; `winner` solo existe en `finished`.

## Configuración (ConfigService)

| Variable | Defecto | Uso |
|---|---|---|
| `GAME_IDLE_TTL_MS` | `1800000` | Caducidad sin acciones en `preparing`, `playing` y `finished` (FR-032) |
| `GAME_WAITING_TTL_MS` | `1800000` | Sin cambios (001) |
| `GAME_DISCONNECT_GRACE_MS` | `10000` | Ahora también en `playing` y `finished` |
