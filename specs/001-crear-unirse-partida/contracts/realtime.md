# Contrato de tiempo real (Socket.IO)

Mismo origen que la API, ruta por defecto de Socket.IO.

## Conexión

Handshake `auth`: `{ "code": string, "playerId": string }`.

- Si la partida no existe o el id no pertenece a ella, el servidor rechaza la conexión con error `GAME_NOT_FOUND` o `NOT_A_PLAYER`.
- Si es válida, el socket entra a la sala `game:{code}`, se cancela cualquier gracia pendiente del jugador y el servidor emite `game:updated` al socket recién conectado.

## Servidor → cliente

| Evento | Payload | Cuándo |
|---|---|---|
| `game:updated` | `GameView` (con `me` propio de cada receptor) | Al conectar, al unirse el segundo jugador (SC-003, FR-010), al terminar por abandono (FR-018) |

## Cliente → servidor

Ninguno en esta feature. El cliente solo escucha; las acciones pasan por REST.

## Desconexión

- En `waiting`: no cambia el estado; el creador conectado cuenta como actividad (FR-017).
- En `preparing`: al caer el último socket de un jugador se inicia la gracia (`GAME_DISCONNECT_GRACE_MS`). Si vence sin reconexión, la partida pasa a `ended` (`endReason: "player_left"`) y se emite `game:updated` al rival.
- El cliente reconecta automáticamente (comportamiento por defecto de Socket.IO) y muestra "Reconectando…" con `aria-live` mientras tanto.
