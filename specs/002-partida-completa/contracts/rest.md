# Contrato REST (ampliación)

Amplía el [contrato de la 001](../../001-crear-unirse-partida/contracts/rest.md): prefijo `/api`, JSON, cabecera `X-Player-Id` obligatoria en todo lo de abajo, mismo formato de error. Tipos en `packages/shared` ([data-model](../data-model.md)).

Todas las respuestas correctas devuelven la `GameView` actualizada de quien llama, y el servidor emite `game:updated` a los dos jugadores.

## PUT /api/games/:code/chain: confirmar cadena (FR-001 a FR-005)

Petición: `{ "words": string[] }` (5 elementos).

Respuesta `200`: `GameView`. Si con esta confirmación las dos cadenas están listas, `status = "playing"` y `play.turn` indica quién empieza.

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `CHAIN_INVALID` | Alguna palabra no es válida o está repetida. `details: [{ index, reason }]`, con `reason` en `empty`, `too_short`, `too_long`, `invalid_chars`, `duplicate` |
| 409 | `CHAIN_ALREADY_CONFIRMED` | Ya estaba confirmada (el cliente lo trata como éxito y recarga la vista) |
| 409 | `WRONG_PHASE` | La partida no está en `preparing` |

## POST /api/games/:code/guess: adivinar (FR-006 a FR-013)

Petición: `{ "guess": string, "moveCount": number }`. `guess` es la palabra completa (prefijo visible + letras escritas).

Respuesta `200`: `GameView`. Acierto: la palabra pasa a `board.revealed` y el turno sigue siendo `me` (o `status = "finished"` si era la cuarta). Fallo: `turn = "rival"`.

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `GUESS_INVALID` | Longitud distinta, caracteres no válidos o prefijo visible alterado; no consume el turno |
| 409 | `NOT_YOUR_TURN` | No es su turno |
| 409 | `STALE_MOVE` | `moveCount` no coincide (doble envío o vista desactualizada) |
| 409 | `WRONG_PHASE` | La partida no está en `playing` |

## POST /api/games/:code/hint: pedir la siguiente letra (FR-014 a FR-017)

Petición: `{ "moveCount": number }`.

Respuesta `200`: `GameView` con la letra añadida a `board.current.visible`, una entrada `hint` en el historial y `turn = "rival"`.

| HTTP | `code` | Cuándo |
|---|---|---|
| 409 | `HINT_UNAVAILABLE` | Revelaría la última letra |
| 409 | `NOT_YOUR_TURN`, `STALE_MOVE`, `WRONG_PHASE` | Igual que en `guess` |

## POST /api/games/:code/rematch: proponer o aceptar revancha (FR-023, FR-024)

Sin cuerpo. Si el rival ya la había propuesto, cuenta como aceptación: `status = "preparing"` con todo vacío. Si no, `result.rematch.me = true`. Repetirla es idempotente.

Errores: `409 WRONG_PHASE` si la partida no está en `finished`.

## POST /api/games/:code/rematch/decline: rechazar revancha (clarificación)

Sin cuerpo. Solo si el rival la propuso. La partida pasa a `ended` con `endReason = "rematch_declined"`; quien rechaza vuelve al inicio y el rival ve el aviso.

Errores: `409 REMATCH_UNAVAILABLE` si no hay propuesta del rival; `409 WRONG_PHASE` fuera de `finished`.

## GET /api/games/:code

Sin cambios de forma; devuelve la `GameView` ampliada (FR-025). En `finished` y `ended` también responde mientras la partida exista.

## Formato de error

```json
{ "statusCode": 400, "error": "Bad Request", "message": "…", "code": "CHAIN_INVALID",
  "details": [{ "index": 2, "reason": "duplicate" }] }
```

`details` solo aparece con `CHAIN_INVALID`.
