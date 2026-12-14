<!--
Sync Impact Report
- Version change: 1.0.0 → 1.0.1 (PATCH, aclaración de redacción)
- Principios modificados: ninguno
- Secciones modificadas: Stack y Restricciones Técnicas (regla del juego:
  la primera palabra se muestra y se adivinan las 4 restantes)
- Secciones añadidas: ninguna
- Secciones eliminadas: ninguna
- Plantillas y documentos actualizados: CLAUDE.md ✅
- TODOs diferidos: ninguno
-->
# Adivina la Palabra Constitution

## Core Principles

### I. Tipado Estricto (NON-NEGOTIABLE)
Todo el código TypeScript MUST compilar con `strict: true` en todos los paquetes.
El uso de `any` (explícito o mediante casts como `as any`) está PROHIBIDO; se debe usar
`unknown` con estrechamiento de tipos o tipos genéricos.
Rationale: el contrato entre front y back depende de tipos fiables.

### II. Monorepo con Núcleo Compartido
El repositorio MUST organizarse en `apps/web` (Next.js), `apps/api` (NestJS) y
`packages/shared`. `packages/shared` contiene los tipos y las reglas puras del juego,
y es la única fuente de verdad que consumen front y back. Las apps MUST NOT duplicar
tipos ni reglas definidas en `shared`, y `shared` MUST NOT depender de las apps ni de
frameworks (React, NestJS).

### III. Componentes Pequeños y Lógica Separada
Los componentes de React MUST ser pequeños (idealmente menos de 100 líneas),
reutilizables y puramente de presentación. La lógica de negocio MUST vivir en custom
hooks o en `utils.ts`; la lógica similar repetida MUST abstraerse en lugar de copiarse.

### IV. Interfaces Completas y Accesibles
Toda interfaz MUST manejar los cuatro estados: loading, empty, error y data.
MUST usar roles semánticos y atributos `aria-*` donde corresponda, y MUST usar tokens
de diseño de Tailwind en lugar de valores mágicos (colores, tamaños o espaciados
arbitrarios).

### V. Backend NestJS Disciplinado
Los controladores MUST ser delgados y delegar la lógica en servicios. Los DTOs MUST
validarse con `class-validator`. Los errores MUST señalizarse con las excepciones
nativas de Nest (`BadRequestException`, `NotFoundException`, etc.). La configuración
MUST leerse con `ConfigService`; los secretos MUST NOT estar hardcodeados.

### VI. Reglas del Juego Puras y Probadas
Las reglas del juego (validar adivinanzas, revelar letras, perder turno, determinar
ganador, etc.) MUST implementarse como funciones puras, sin efectos secundarios ni
dependencias de I/O, y MUST tener pruebas unitarias. Una regla sin prueba unitaria
no se considera terminada.

### VII. Flujo de Trabajo con Plan Previo
Antes de modificar más de 2 archivos, se MUST presentar un plan breve y esperar
confirmación. NO se deben modificar archivos `.env`, `/dist`, `/build` ni
`node_modules`, y NO se deben agregar ni cambiar dependencias sin avisar.

### VIII. Calidad como Puerta de Salida
Una tarea NO se da por terminada hasta que `npm run lint`, `npx tsc --noEmit` y
`npm run test` pasen sin errores. Si alguno falla, se informa del fallo en lugar de
declarar la tarea completada.

### IX. Alcance Acotado de la v1
La v1 MUST soportar solo español, sin login ni cuentas de usuario y sin persistencia
permanente. El estado de las partidas vive en memoria detrás de una interfaz de
repositorio, de modo que una persistencia futura pueda sustituirse sin cambiar los
servicios. Funcionalidad fuera de este alcance requiere enmendar esta constitución.

## Stack y Restricciones Técnicas

- Frontend: React / Next.js, TypeScript, Tailwind, TanStack Query, Axios, Zustand.
- Backend: Node.js, NestJS.
- Pruebas: Jest / Vitest / React Testing Library.
- Juego: dos jugadores en remoto; cada uno escribe 5 palabras relacionadas y el otro
  ve la primera completa y adivina las 4 siguientes en orden, a partir de la palabra
  anterior y la inicial; pedir una letra extra cuesta el turno; gana quien adivine
  primero las 4 palabras ocultas del rival.

## Flujo de Desarrollo y Puertas de Calidad

- Cada cambio MUST verificarse contra los principios I–IX antes de darse por listo.
- Los planes de implementación MUST incluir una comprobación de cumplimiento de esta
  constitución y justificar explícitamente cualquier desviación.
- Comandos clave: `npm run dev`, `npm run test`, `npm run lint`, `npx tsc --noEmit`.

## Governance

Esta constitución prevalece sobre otras prácticas del proyecto. Las enmiendas MUST
documentarse, justificarse y aprobarse por el responsable del proyecto, e incluir un plan
de migración si afectan código existente. El versionado sigue semver: MAJOR para
eliminar o redefinir principios de forma incompatible, MINOR para añadir principios o
ampliar guía de forma material, PATCH para aclaraciones y correcciones de redacción.
Toda revisión de código o PR MUST verificar el cumplimiento; la complejidad adicional
MUST justificarse. `CLAUDE.md` es la guía de desarrollo en tiempo de ejecución.

**Version**: 1.0.1 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-14
