# Contrato REST

Prefijo `/api`. JSON. Tipos definidos en `packages/shared` (`GameView`, `GameErrorCode`).

## POST /api/games — crear partida (FR-001, FR-002)

Petición: `{ "nickname": string }`

Respuesta `201`: `{ "playerId": string, "game": GameView }` (`game.status = "waiting"`).

Errores: `400 NICKNAME_INVALID`.

## POST /api/games/:code/join — unirse (FR-004, FR-005, FR-008, FR-013)

El `:code` se normaliza en el servidor.

Petición: `{ "nickname": string }`. Cabecera opcional `X-Player-Id`: si ya pertenece a la partida, se devuelve su sesión sin ocupar otro lugar.

Respuesta `200`: `{ "playerId": string, "game": GameView }` (`status = "preparing"` al entrar el segundo).

Errores:

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `NICKNAME_INVALID` | Apodo fuera de 2–20 caracteres |
| 404 | `GAME_NOT_FOUND` | Código inexistente o caducado (FR-007, FR-017) |
| 409 | `GAME_FULL` | Ya hay 2 jugadores y quien llama no es uno de ellos (FR-006) |
| 409 | `NICKNAME_TAKEN` | Mismo apodo que el creador, sin distinguir mayúsculas ni tildes |

## GET /api/games/:code — recuperar partida al recargar (FR-011)

Cabecera obligatoria `X-Player-Id`.

Respuesta `200`: `GameView` (incluye `me`).

Errores: `404 GAME_NOT_FOUND`; `403 NOT_A_PLAYER` si el id no pertenece a la partida.

## Formato de error

```json
{ "statusCode": 409, "error": "Conflict", "message": "…", "code": "GAME_FULL" }
```

El cliente muestra texto en español según `code`, no según `message`.
