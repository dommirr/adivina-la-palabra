# Contrato de interfaz

Todo en `/partida/[code]`, según `status` de la vista. Cada pantalla tiene estados de carga, vacío, error y datos (constitución IV).

| Estado | Pantalla | Contenido clave |
|---|---|---|
| `preparing`, sin cadena propia | Escribir cadena | 5 campos "Palabra 1"…"Palabra 5" (la 1 indica que el rival la verá completa), error por campo, botón "Confirmar palabras" |
| `preparing`, cadena propia confirmada | Esperar al rival | Su cadena en solo lectura y "Esperando a que {rival} confirme…" |
| `playing` | Juego | Indicador de turno, tablero, campo de intento (prefijo fijo + resto), "Pedir letra" con motivo si no está disponible, avance "Tú: n de 4" y "{rival}: n de 4", historial |
| `finished` | Resultado | Ganador, las dos cadenas, "Proponer revancha" / "Aceptar" / "Rechazar", "Volver al inicio" |
| `ended` | Partida terminada | Mensaje según `endReason` (abandono, caducidad o revancha rechazada) y "Volver al inicio" |

Comunes: selector de tema claro/oscuro en todas las pantallas, palabras en mayúsculas (`toLocaleUpperCase('es')`), región `aria-live` con anuncios de turno y resultado, historial con etiqueta textual e icono, todo operable con teclado.
