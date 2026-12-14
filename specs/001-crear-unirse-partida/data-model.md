# Data Model: Crear y unirse a una partida

Los tipos viven en `packages/shared/src/types.ts`. El almacenamiento es en memoria tras `GameRepository`.

## Game (Partida)

| Campo | Tipo | Notas |
|---|---|---|
| `code` | `string` | 6 caracteres del alfabeto legible, mayúsculas; único; clave primaria (FR-002) |
| `status` | `"waiting" \| "preparing" \| "ended"` | Ver transiciones |
| `players` | `Player[]` | 1 o 2 elementos; el primero es el creador |
| `endReason` | `"player_left" \| null` | Solo con `status = "ended"` |
| `leftRole` | `PlayerRole \| null` | Rol de quien abandonó; solo con `status = "ended"` |
| `createdAt` | `number` (ms epoch) | |
| `lastActivityAt` | `number` (ms epoch) | Base de la caducidad en espera (FR-017) |

Solo servidor (no se expone): temporizadores de gracia por jugador, sockets conectados por jugador.

## Player (Jugador)

| Campo | Tipo | Notas |
|---|---|---|
| `id` | `string` (UUID v4) | Generado por el servidor; secreto de la pestaña; no se envía al rival |
| `nickname` | `string` | 2 a 20 caracteres visibles (FR-003); se guarda el original |
| `role` | `"creator" \| "guest"` | |

## GameView (vista enviada a clientes)

Lo que reciben REST y `game:updated`. Nunca incluye `id` de los jugadores.

| Campo | Tipo |
|---|---|
| `code` | `string` |
| `status` | `GameStatus` |
| `endReason` | `"player_left" \| null` |
| `endedBy` | `"me" \| "rival" \| null` (quién abandonó, según quien consulta) |
| `players` | `{ nickname: string; role: PlayerRole }[]` |
| `me` | `{ nickname: string; role: PlayerRole }` (el jugador que consulta) |

## Enlace de invitación

No se almacena: se deriva como `{origen web}/partida/{code}`.

## Reglas de validación (funciones puras en `shared`)

- `normalizeCode(input)`: mayúsculas, quita espacios y guiones; `isValidCode` comprueba 6 caracteres del alfabeto.
- `validateNickname(input)`: recorta; 2 a 20 grafemas; sin caracteres de control. Devuelve resultado con motivo (`too_short`, `too_long`, `invalid_chars`).
- `normalizeNickname(input)`: minúsculas, sin tildes, recortado; se usa para comparar (FR-008).
- `decideJoin(game, nickname, playerId?)`: devuelve uno de `{ kind: "rejoin" }` (ya pertenece), `{ kind: "join" }`, `{ kind: "error", code }` con `GAME_FULL` o `NICKNAME_TAKEN`.

## Transiciones de estado

```text
(crear) ──▶ waiting ──(se une el 2.º jugador)──▶ preparing ──(jugador no vuelve tras gracia)──▶ ended
              │
              └──(30 min sin actividad del creador)──▶ eliminada (GAME_NOT_FOUND)
```

- `waiting → preparing`: al unirse el segundo jugador; la sala queda cerrada (FR-005).
- `preparing → ended`: un jugador pierde la conexión y no regresa en `GAME_DISCONNECT_GRACE_MS` (FR-018).
- `ended` es terminal: nadie puede volver a entrar (`joinGame` responde `GAME_NOT_FOUND`). Los dos clientes ven el aviso y vuelven al inicio; la partida se elimina 60 s después de terminar.
- Invariante (SC-005): `players.length <= 2` siempre.

## Configuración (ConfigService)

| Variable | Defecto | Uso |
|---|---|---|
| `GAME_WAITING_TTL_MS` | `1800000` | Caducidad en espera (FR-017) |
| `GAME_DISCONNECT_GRACE_MS` | `10000` | Gracia antes de terminar por abandono (FR-018) |
| `WEB_ORIGIN` | `http://localhost:3000` | CORS y construcción del enlace |
