---
name: nestjs-backend
description: Estándares de arquitectura, controladores, servicios, DTOs y manejo de errores para proyectos Node.js con NestJS.
---

Al crear o modificar código en el backend (NestJS), aplica estas reglas:

## Arquitectura y Módulos

- **Separación de responsabilidades:** Los controladores (`*.controller.ts`) solo manejan rutas, validación de entrada y códigos HTTP. Toda la lógica de negocio vive en los servicios (`*.service.ts`).
- **Encapsulamiento:** Cada dominio debe tener su propio módulo (`*.module.ts`) exportando únicamente los servicios que otros módulos necesiten consumir.
- **Inyección de dependencias:** Inyecta siempre dependencias por constructor usando `private readonly`.

## Validación y DTOs

- Define clases DTO (`CreateXDto`, `UpdateXDto`) para todas las entradas de datos (`@Body()`, `@Query()`, `@Param()`).
- Usa decoradores de `class-validator` y `class-transformer` en los DTOs.
- Nunca expongas entidades de base de datos directamente en las respuestas; mapea o serializa los datos de salida.

## Manejo de Errores y Seguridad

- Usa las excepciones nativas de NestJS (`NotFoundException`, `BadRequestException`, `ConflictException`, `UnauthorizedException`) en lugar de devolver errores genéricos o capturar excepciones sin relanzarlas.
- Nunca hardcodees secretos ni variables de entorno; usa `ConfigService` de `@nestjs/config`.

## Convenciones de Código

- Prohibido usar `any`; define interfaces o tipos explícitos para respuestas y payloads.
- Mantén los métodos de los servicios enfocados en una sola tarea y usa `async/await` de forma consistente.
