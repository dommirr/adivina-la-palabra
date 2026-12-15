# Contrato de tiempo real (ampliación)

Sin eventos nuevos respecto a la [001](../../001-crear-unirse-partida/contracts/realtime.md). El cliente solo escucha; las acciones van por REST.

## Servidor → cliente

| Evento | Payload | Cuándo (nuevo) |
|---|---|---|
| `game:updated` | `GameView` del receptor | Tras confirmar cadena, empezar la partida, adivinar, pedir pista, proponer, aceptar o rechazar revancha, caducidad y abandono en cualquier fase |

Cada socket recibe la vista construida para su jugador (`buildPlayView`/`buildResultView`), así que una difusión nunca contiene la cadena oculta, las pistas ni el historial del rival (FR-027).

## Desconexión

La gracia de `GAME_DISCONNECT_GRACE_MS` se aplica en `preparing`, `playing` y `finished`. Si vence, la partida pasa a `ended` (`player_left`). La conexión del socket no cuenta como actividad para la caducidad de esas fases (FR-032).
