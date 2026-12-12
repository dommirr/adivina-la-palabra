---
name: ui-components
description: Estándares para crear componentes de interfaz, estilos y manejo de estados visuales.
---

Al crear o modificar componentes visuales:

- Prioriza la accesibilidad (etiquetas `aria-*` y roles semánticos).
- Maneja siempre los 4 estados de interfaz: carga (`loading`), vacío (`empty`), error (`error`) y éxito (`data`).
- Extrae los textos estáticos o constantes fuera del JSX principal.
- Usa tokens de diseño consistentes en lugar de valores mágicos (colores hexadecimales o píxeles arbitrarios).
- Los componentes no deben superar las 100 lineas, salvo que sea necesario. Se puede abstraer logina a custom hooks o archivos `utils.ts` para cumplir con esta regla.
