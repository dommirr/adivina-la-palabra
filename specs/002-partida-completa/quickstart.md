# Quickstart: validar la partida completa

## Requisitos y comandos

Los mismos de la [001](../001-crear-unirse-partida/quickstart.md): Node.js 22 LTS, `npm install`, `npm run dev:api` (3001) y `npm run dev:web` (3000). Antes de cerrar la feature deben pasar:

```bash
npm run lint
npm run typecheck
npm run test
```

## Escenarios manuales (dos pestañas: A y B)

Crea una partida en A y únete en B (flujo de la 001). Cadenas de ejemplo:

- A: `mar`, `ola`, `surf`, `tabla`, `madera`
- B: `sol`, `Playa`, `arena`, `castillo`, `torre`

1. **Validación de cadena (US1)**: en A escribe `mar`, `ola`, `ola`, `t4bla`, `m`. Esperado: errores junto a la palabra 3 (repetida), 4 (caracteres) y 5 (muy corta); no se confirma.
2. **Confirmar y esperar (US1)**: confirma una cadena válida en A. Esperado: A ve su cadena bloqueada y "Esperando…"; B no ve ninguna palabra de A. Recarga A: sigue igual (US6).
3. **Inicio (US1)**: confirma en B. Esperado: ambos pasan al juego en menos de 1 s y ven quién empieza. Supongamos que empieza A.
4. **Tablero (US2)**: A ve `SOL` completa y `P _ _ _ _`. B ve que el turno es del rival.
5. **Acierto sin tildes (US2)**: A escribe `laya` (la P ya está fija). Esperado: `PLAYA` revelada, aparece `A _ _ _ _`, A sigue en turno; en B el avance del rival pasa a "1 de 4".
6. **Fallo (US2)**: A escribe `rbol` tras la `A`. Esperado: "Fallo" en el historial de A y el turno pasa a B.
7. **Fuera de turno (US2)**: en A, el campo y "Pedir letra" están desactivados y se indica que es el turno del rival.
8. **Pista (US3)**: en B, pulsa "Pedir letra". Esperado: B ve una letra más en su palabra actual, el turno pasa a A, A no ve esa letra. B la sigue viendo en su siguiente turno y tras recargar.
9. **Sin última letra (US3)**: con una palabra de 3 letras, pide pistas en turnos sucesivos hasta que solo falte una. Esperado: "Pedir letra" deshabilitado con el motivo.
10. **ñ (US2)**: en una partida nueva usa `año` en la cadena del rival. Esperado: `ano` cuenta como fallo y `año` / `AÑO` como acierto.
11. **Final (US5)**: completa las 4 palabras de B desde A. Esperado: ambos ven a A como ganador y las dos cadenas en mayúsculas.
12. **Revancha (US5)**: A propone; B ve la propuesta y acepta. Esperado: ambos en preparación con todo vacío; al confirmar, empieza B (perdió). Repite y esta vez rechaza: ambos vuelven al inicio.
13. **Historial accesible (US4)**: con lector de pantalla (VoiceOver), recorre el historial: cada entrada se lee como "Acierto", "Fallo" o "Pista" con su palabra o letra; los cambios de turno se anuncian.
14. **Abandono (FR-026)**: cierra B durante el juego y espera más de 10 s. Esperado: A ve que la partida terminó sin ganador.
15. **Caducidad (FR-032)**: con `GAME_IDLE_TTL_MS=5000` en `apps/api/.env`, deja una partida en juego sin acciones algo más de 60 s (intervalo del barrido). Esperado: ambos ven que la partida terminó.
16. **Tema (US7)**: cambia a oscuro, recarga y abre una partida nueva en otra pestaña. Esperado: se mantiene el tema; sin preferencia guardada, sigue al sistema.
17. **Privacidad (SC-003)**: en las herramientas de desarrollo de A, revisa las respuestas REST y los mensajes del socket durante el juego. Esperado: no aparece ninguna palabra oculta de B, ni letras no reveladas, ni pistas o intentos de B.

## Pruebas automáticas relevantes

- `packages/shared`: `normalizeWord` y `wordsEqual` (mayúsculas, tildes, diéresis, ñ ≠ n), `validateWord` y `validateChain` (límites 2/20, caracteres, repetidas con tildes), `canRequestHint` (longitudes 2, 3 y 20), cada transición (acierto, fallo, cuarta palabra, pista, fuera de turno, `moveCount` viejo, revancha propuesta, aceptada, simultánea y rechazada) y `buildPlayView` (ninguna letra oculta en la vista).
- `apps/api`: servicio (confirmaciones simultáneas inician una sola vez, sorteo inyectable, `nextStarter` en revancha, gracia y caducidad con temporizadores simulados) y e2e de una partida completa por REST + Socket.IO según [rest.md](./contracts/rest.md) y [realtime.md](./contracts/realtime.md), comprobando que ningún payload del rival contiene su cadena.
- `apps/web`: formulario de cadena con errores por campo, campo de intento con prefijo fijo, botón de pista y su motivo, historial con etiquetas, pantalla final y revancha, selector de tema; cada uno con sus cuatro estados.

Modelo y transiciones: [data-model.md](./data-model.md). Pantallas: [contracts/ui.md](./contracts/ui.md).

## Resultados (2026-12-14)

Recorridos con un script sobre Chrome sin interfaz (web en el puerto 3100, API en el 3001):

- Escenarios 1 a 8, 10 a 12, 14 a 17: correctos.
- Escenario 9 (sin última letra): cubierto por pruebas unitarias y de componente, no en navegador.
- Escenario 13: comprobado el texto de la región `aria-live` y las etiquetas del historial; **falta la pasada manual con VoiceOver**.
- SC-006 (personas de prueba completan una partida sin ayuda): pendiente.

### Revisión QA (T053)

El `qa-reviewer` no encontró fugas de la cadena del rival ni carreras en el servidor. Corregidos en `apps/web`: un GET antiguo podía pisar la vista del socket; un refresco fallido sustituía la partida por la pantalla de error; anuncio de una transición inexistente al recargar; pérdida del foco al quedar inactivos los controles; aviso de error que sobrevivía al cambio de turno; contraste del acento en tema claro; desborde de palabras largas; números de las reglas repetidos fuera de `shared`.

Después: lint y tipos limpios; api 32 + 9 (e2e), web 65, shared 59; recorrido en navegador 27/27 sin errores de consola, y comprobación a 360 px con palabras de 20 letras.

Pendiente: pruebas de API para abandono con revancha propuesta, acciones sobre una partida ya caducada y POST simultáneos.
