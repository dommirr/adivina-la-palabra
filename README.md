# Adivina la Palabra

Juego web de adivinar palabras para 2 jugadores en remoto. Solo español, sin login. Las reglas están en [CLAUDE.md](./CLAUDE.md) y las especificaciones en [specs/](./specs).

## Cómo se juega

1. Un jugador crea la partida y comparte el enlace o el código.
2. Cada uno escribe en secreto 5 palabras relacionadas. El rival ve la primera y adivina las otras 4 en orden.
3. Si aciertas, sigues; si fallas, pasa el turno. Pedir una letra también cuesta el turno.
4. Gana quien adivine primero las 4 palabras ocultas. Después se puede pedir revancha.

## Arrancar en local

```bash
npm install
npm run dev:api   # terminal 1: API en http://localhost:3001
npm run dev:web   # terminal 2: web en http://localhost:3000
```

Si el puerto 3000 está ocupado, arranca la web en otro puerto y avisa a la API:

```bash
PORT=3001 WEB_ORIGIN=http://localhost:3100 npm run dev:api
PORT=3100 npm run dev:web
```

Para probar con dos jugadores, abre la web en dos pestañas del mismo navegador: la identidad vive en `sessionStorage`, así que cada pestaña es un jugador distinto.

## Variables de entorno

Copia los ejemplos a `.env` (no se versionan):

| Archivo | Variable | Valor por defecto | Uso |
|---|---|---|---|
| `apps/api/.env` | `PORT` | `3001` | Puerto de la API |
| | `WEB_ORIGIN` | `http://localhost:3000` | Origen permitido por CORS |
| | `GAME_WAITING_TTL_MS` | `1800000` | Caducidad de una partida que espera rival |
| | `GAME_DISCONNECT_GRACE_MS` | `10000` | Gracia antes de terminar una partida por abandono |
| | `GAME_IDLE_TTL_MS` | `1800000` | Caducidad sin acciones de una partida con dos jugadores |
| `apps/web/.env.local` | `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | URL de la API |

## Calidad

```bash
npm run lint
npm run typecheck
npm run test
```

## Estructura

- `apps/web`: Next.js, Tailwind, TanStack Query, Axios, Zustand.
- `apps/api`: NestJS (REST + Socket.IO), estado en memoria tras `GameRepository`.
- `packages/shared`: tipos y reglas puras. Se compila a `dist` (`npm run build:shared`); los scripts raíz lo hacen solos.
