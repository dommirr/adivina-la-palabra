# Quickstart: validar crear y unirse a una partida

## Requisitos

- Node.js 22 LTS y dependencias instaladas con `npm install` en la raíz.
- Puertos libres: web `3000`, api `3001` (configurables).

## Comandos de calidad

```bash
npm run lint
npm run typecheck   # equivale a tsc --noEmit en cada paquete
npm run test
```

Todos deben pasar sin errores (constitución VIII).

## Escenarios manuales (dos pestañas del mismo navegador)

```bash
npm run dev:api   # terminal 1 (puerto 3001)
npm run dev:web   # terminal 2 (puerto 3000; si está ocupado, ver README)
```

1. **Crear (US1)**: en la pestaña A abre `http://localhost:3000`, escribe un apodo y pulsa "Crear partida". Esperado: pantalla de espera con el código de 6 caracteres y "Copiar enlace"; al copiar aparece una confirmación. Con apodo vacío o de 1 carácter, mensaje claro y no se crea nada.
2. **Unirse por enlace (US2)**: pega el enlace en la pestaña B y escribe otro apodo. Esperado: B entra a preparación; A muestra al rival y pasa a preparación sin recargar, en menos de 2 s.
3. **Unirse por código (US2)**: repite con una partida nueva escribiendo el código en minúsculas y con un guion (`ab-cd12`) en la página inicial. Esperado: se une igual.
4. **Rechazos (US3)**: en una pestaña C abre el enlace de la partida completa → "partida completa"; abre `/partida/ZZZZZZ` → "no existe"; en B usa el mismo apodo del creador (otra mayúscula) → pide otro.
5. **Recarga (US4)**: recarga A y B en espera y en preparación. Esperado: mantienen apodo y rol. Abrir el enlace de la propia partida en otra pestaña lo trata como jugador distinto.
6. **Abandono (FR-018)**: cierra la pestaña B durante la preparación y espera más de 10 s. Esperado: A ve el aviso de partida terminada con botón para volver al inicio.
7. **Caducidad (FR-017)**: con `GAME_WAITING_TTL_MS=5000` y `GAME_DISCONNECT_GRACE_MS=2000` en `apps/api/.env` (el barrido corre cada 60 s; la partida deja de existir al consultarla), crea una partida, cierra la pestaña y espera unos segundos; el enlace ahora muestra "no existe".

## Pruebas automáticas relevantes

- `packages/shared`: apodo (límites 2/20, tildes, emojis), código (normalización y alfabeto), `decideJoin` (todos los casos).
- `apps/api`: servicio (crear, unirse, completa, apodo repetido, unión simultánea al último lugar, caducidad y gracia con temporizadores simulados) y e2e REST + Socket.IO según [rest.md](./contracts/rest.md) y [realtime.md](./contracts/realtime.md).
- `apps/web`: formularios y pantallas con sus cuatro estados (loading, empty, error, data) y el respaldo de copiado manual.

Modelo de datos y transiciones: [data-model.md](./data-model.md).
