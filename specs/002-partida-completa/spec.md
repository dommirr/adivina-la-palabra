# Feature Specification: Partida completa

**Feature Branch**: `002-partida-completa`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Partida completa, desde escribir las palabras hasta el ganador. Continúa la feature 001 (crear y unirse a una partida): empieza en la fase de preparación, cuando ya hay 2 jugadores. Preparación con cadenas secretas de 5 palabras, turnos y adivinanza en orden, pista de letra que cuesta el turno, información visible de turno, avance e historial, fin de partida con ganador y revancha, conservación del estado al recargar, abandono sin ganador, palabras ocultas que nunca llegan al rival, interfaz en español con tema claro y oscuro, accesible en móvil y escritorio. Fuera de alcance: cuentas, ranking, chat, temporizador por turno, varios idiomas, más de 2 jugadores y validación contra diccionario."

## Clarifications

### Session 2026-12-14

- Q: Si un intento tiene una longitud distinta a la de la palabra oculta actual, ¿qué pasa? → A: Se rechaza sin coste: el campo solo admite esa longitud y el turno sigue.
- Q: Si el intento no encaja con la inicial o las letras de pista visibles, ¿qué pasa? → A: La inicial y las letras de pista vienen ya escritas y no se pueden cambiar; el jugador solo completa los huecos.
- Q: ¿Puede el rival rechazar la revancha, y qué pasa entonces? → A: Sí, con un botón "Rechazar": ambos ven que no habrá revancha y vuelven al inicio; la partida se cierra.
- Q: ¿Cuánto tiempo sin acciones debe pasar para que caduque una partida en preparación, en juego o terminada? → A: 30 minutos, igual que en la feature 001.
- Q: En la revancha, ¿quién juega primero? → A: Empieza quien perdió la partida anterior.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Escribir la cadena secreta (Priority: P1)

Con los 2 jugadores ya en la partida, cada uno escribe en secreto una cadena ordenada de 5 palabras relacionadas entre sí. Al confirmarla queda bloqueada y el jugador ve que espera al rival. Cuando ambos confirman, la partida empieza y se sortea quién juega primero.

**Why this priority**: Sin cadenas no hay nada que adivinar; es la entrada obligatoria a la partida.

**Independent Test**: En dos pestañas, escribir y confirmar una cadena válida en cada una; comprobar que la primera en confirmar ve la espera sin ver las palabras del rival, que ambas pasan a la partida al confirmar la segunda y que una de las dos tiene el turno.

**Acceptance Scenarios**:

1. **Given** una partida en preparación, **When** el jugador escribe 5 palabras válidas y confirma, **Then** su cadena queda bloqueada y ve que espera al rival.
2. **Given** el jugador escribe una palabra con números, espacios o signos, de menos de 2 o más de 20 letras, o repetida dentro de su cadena, **When** intenta confirmar, **Then** ve un mensaje claro junto a la palabra afectada y la cadena no se confirma.
3. **Given** un jugador ya confirmó, **When** el rival todavía escribe, **Then** el que confirmó no puede editar su cadena y el rival no ve ninguna de sus palabras.
4. **Given** ambos jugadores confirmaron, **When** se confirma la segunda cadena, **Then** los dos pasan a la partida y ambos ven a quién le tocó empezar por sorteo.

---

### User Story 2 - Adivinar la cadena del rival por turnos (Priority: P1)

En su turno, el jugador ve la primera palabra del rival completa y, de la siguiente, solo la inicial y los espacios de las letras restantes. Escribe un intento: si acierta, la palabra queda visible, aparece la inicial de la siguiente y sigue jugando; si falla, el turno pasa al rival. Gana el primero que adivina las 4 palabras ocultas.

**Why this priority**: Es el núcleo del juego; con la US1 forma el mínimo jugable de principio a fin.

**Independent Test**: Jugar una partida en dos pestañas con cadenas conocidas, alternando aciertos y fallos, hasta que un jugador adivine las 4 palabras; comprobar el cambio de turno, la revelación de palabras y el ganador.

**Acceptance Scenarios**:

1. **Given** es el turno del jugador, **When** escribe la palabra oculta actual (con o sin tildes o diéresis, en mayúsculas o minúsculas), **Then** la palabra se muestra completa en mayúsculas, aparece la inicial de la siguiente y el turno sigue siendo suyo.
2. **Given** es el turno del jugador, **When** escribe una palabra distinta de la oculta, **Then** el intento se registra como fallo y el turno pasa al rival.
3. **Given** la palabra oculta lleva ñ, **When** el jugador escribe la misma palabra con n, **Then** cuenta como fallo.
4. **Given** no es el turno del jugador, **When** intenta adivinar o pedir pista, **Then** no puede hacerlo y la interfaz indica que es el turno del rival.
5. **Given** el jugador ha adivinado 3 palabras ocultas, **When** acierta la cuarta, **Then** la partida termina y él es el ganador.

---

### User Story 3 - Pedir la siguiente letra (Priority: P2)

En su turno, el jugador puede pedir la siguiente letra de la palabra actual. Su turno termina de inmediato, la letra se suma a lo que ve de esa palabra y la sigue viendo en sus turnos siguientes. Solo él la ve.

**Why this priority**: Añade decisión táctica y evita bloqueos, pero se puede jugar sin ella.

**Independent Test**: En el turno de un jugador, pedir pista; comprobar que el turno pasa al rival, que la letra solo aparece en la pantalla de quien la pidió y que sigue visible en su siguiente turno.

**Acceptance Scenarios**:

1. **Given** es el turno del jugador y a la palabra actual le faltan al menos 2 letras por mostrar, **When** pide la siguiente letra, **Then** ve la letra en su posición, el turno pasa al rival y no puede adivinar hasta su próximo turno.
2. **Given** el jugador pidió una letra en un turno anterior, **When** vuelve a tener el turno, **Then** sigue viendo esa letra.
3. **Given** el jugador pidió una letra, **When** el rival mira su pantalla, **Then** el rival no ve esa letra ni ninguna otra de la palabra del jugador.
4. **Given** a la palabra actual solo le falta una letra por mostrar, **When** el jugador está en su turno, **Then** la opción de pedir letra no está disponible y se explica por qué.

---

### User Story 4 - Ver turno, avance e historial (Priority: P2)

Cada jugador ve en todo momento de quién es el turno, su propio avance, el avance del rival (cuántas palabras lleva, sin ver letras ni pistas) y el historial de sus propios intentos, donde aciertos, fallos y pistas se distinguen por texto o icono además del color.

**Why this priority**: Da contexto y permite seguir la partida, pero el juego funciona sin estas vistas detalladas.

**Independent Test**: Jugar varios turnos con aciertos, fallos y pistas y comprobar en ambas pantallas el indicador de turno, los contadores de avance y el historial, también con lector de pantalla y sin color.

**Acceptance Scenarios**:

1. **Given** una partida en curso, **When** cambia el turno, **Then** ambos jugadores ven a quién le toca sin recargar, y el lector de pantalla lo anuncia.
2. **Given** el rival acierta una palabra, **When** el jugador mira la pantalla, **Then** ve aumentar el contador de avance del rival (por ejemplo "2 de 4") sin ver qué palabra fue.
3. **Given** el jugador hizo aciertos, fallos y pidió pistas, **When** consulta su historial, **Then** ve cada entrada en orden con su palabra o letra y una etiqueta textual ("Acierto", "Fallo", "Pista") además del color.

---

### User Story 5 - Fin de partida y revancha (Priority: P2)

Al terminar, ambos ven quién ganó y las dos cadenas completas. Cualquiera puede proponer revancha; si el otro acepta, vuelven a la preparación con los mismos jugadores y cadenas nuevas.

**Why this priority**: Cierra el ciclo y facilita seguir jugando, pero una partida aislada ya tiene valor.

**Independent Test**: Terminar una partida, comprobar el resultado y las cadenas en ambas pantallas, proponer revancha desde una pestaña, aceptarla desde la otra y verificar que ambos vuelven a preparación con cadenas vacías.

**Acceptance Scenarios**:

1. **Given** un jugador adivina la última palabra oculta, **When** termina la partida, **Then** ambos ven el nombre del ganador y las dos cadenas completas en mayúsculas.
2. **Given** la partida terminó, **When** un jugador propone revancha, **Then** el rival ve la propuesta y puede aceptarla, y quien la propuso ve que espera respuesta.
3. **Given** un jugador propuso revancha, **When** el rival acepta, **Then** ambos vuelven a la preparación en la misma partida, con cadenas, pistas e historial vacíos, y al empezar juega primero quien perdió.
4. **Given** un jugador propuso revancha, **When** el rival la rechaza, **Then** ambos ven que no habrá revancha y vuelven al inicio, y la partida se cierra.

---

### User Story 6 - Recargar sin perder la partida (Priority: P2)

Un jugador que recarga la página vuelve exactamente a donde estaba: su identidad, su cadena, el turno, sus pistas y su historial.

**Why this priority**: Evita perder una partida avanzada por una recarga accidental.

**Independent Test**: Recargar en preparación (antes y después de confirmar), durante la partida tras pedir pistas y en la pantalla final, y comprobar que todo se conserva.

**Acceptance Scenarios**:

1. **Given** un jugador en mitad de la partida con pistas e historial, **When** recarga, **Then** vuelve a la misma partida con el mismo turno, las mismas palabras visibles, sus pistas y su historial.
2. **Given** un jugador en preparación que ya confirmó su cadena, **When** recarga, **Then** sigue viendo que espera al rival con la cadena bloqueada.

---

### User Story 7 - Tema claro y oscuro (Priority: P3)

El jugador puede cambiar entre tema claro y oscuro; su elección se recuerda en ese navegador.

**Why this priority**: Mejora la comodidad, pero no afecta al juego.

**Independent Test**: Cambiar el tema, recargar y abrir una nueva partida en el mismo navegador, y comprobar que se mantiene.

**Acceptance Scenarios**:

1. **Given** el jugador no eligió tema, **When** abre el juego por primera vez, **Then** se usa la preferencia de su sistema.
2. **Given** el jugador cambia el tema, **When** recarga o vuelve otro día desde el mismo navegador, **Then** ve el tema elegido.

---

### Edge Cases

- Ambos jugadores confirman la cadena a la vez: la partida empieza una sola vez y el sorteo da un único primer jugador.
- Palabras repetidas que solo difieren en tildes o mayúsculas ("Rosa" y "rosá") cuentan como repetidas; "ano" y "año" no.
- El jugador envía un intento con huecos sin completar o con caracteres no válidos: se le indica el problema y el intento no cuenta ni consume el turno. No puede escribir más letras que huecos ni cambiar la inicial o las letras de pista.
- El jugador pulsa dos veces "Adivinar" o "Pedir letra" rápidamente: solo cuenta una acción.
- El jugador intenta actuar justo cuando su turno ya terminó: la acción se rechaza con un aviso y no altera la partida.
- Palabra oculta de 2 letras: la inicial ya está visible y falta solo una letra, así que no se puede pedir pista.
- Tras acertar una palabra, las letras pedidas como pista para ella dejan de aplicar; la siguiente palabra empieza mostrando solo la inicial.
- Un jugador abandona en preparación, durante la partida o en la pantalla final: el rival ve que la partida terminó, sin ganador, con un botón para volver al inicio.
- Un jugador abandona mientras hay una revancha propuesta: la propuesta se cancela y el rival ve que la partida terminó.
- Ambos jugadores proponen revancha a la vez: se considera aceptada.
- Se pierde la conexión durante el turno: la pantalla lo indica, no se pierde el estado y se recupera al volver la conexión dentro del periodo de gracia.
- El jugador escribe la palabra con espacios al principio o al final: se ignoran.

## Requirements _(mandatory)_

### Functional Requirements

**Preparación**

- **FR-001**: Cuando la partida tiene 2 jugadores, cada uno MUST poder escribir en secreto una cadena ordenada de exactamente 5 palabras.
- **FR-002**: Cada palabra MUST ser una sola palabra de 2 a 20 caracteres formada solo por letras del español (incluidas ñ, letras con tilde y ü); en caso contrario el sistema MUST mostrar un mensaje claro junto a la palabra y no confirmar.
- **FR-003**: Las palabras de una cadena MUST NOT repetirse, comparándolas con la misma normalización que las adivinanzas (FR-010).
- **FR-004**: Una vez confirmada, la cadena MUST NOT poder editarse, y el jugador MUST ver que espera al rival sin ver las palabras de este.
- **FR-005**: Cuando ambos jugadores han confirmado, la partida MUST empezar una sola vez y MUST mostrarse a ambos quién juega primero: en la primera partida se sortea al azar; en una revancha empieza quien perdió la anterior.

**Turnos y adivinanza**

- **FR-006**: Cada jugador MUST avanzar por la cadena del rival en orden, de la segunda a la quinta palabra (4 palabras ocultas).
- **FR-007**: La primera palabra de la cadena del rival MUST mostrarse completa; de la palabra actual MUST mostrarse solo la inicial y un espacio por cada letra restante; las posteriores MUST NOT mostrarse.
- **FR-008**: Si el intento coincide con la palabra actual, esta MUST quedar visible completa, MUST mostrarse la inicial de la siguiente y el mismo jugador MUST conservar el turno.
- **FR-009**: Si el intento no coincide, MUST registrarse como fallo y el turno MUST pasar al rival.
- **FR-010**: La comparación MUST ignorar mayúsculas, tildes y diéresis y MUST distinguir la ñ de la n.
- **FR-011**: Todas las palabras visibles MUST mostrarse en mayúsculas, conservando tildes, diéresis y ñ tal como las escribió su autor.
- **FR-012**: Solo el jugador en turno MUST poder adivinar o pedir pista; cualquier acción fuera de turno MUST rechazarse sin alterar la partida.
- **FR-013**: El campo de intento MUST mostrar ya escritas, y no editables, la inicial y las letras de pista que el jugador ve, y MUST admitir solo letras en los huecos restantes, sin superar la longitud de la palabra. Un intento con huecos sin completar o con caracteres no válidos MUST rechazarse con un mensaje claro, sin contar como fallo ni consumir el turno.

**Pista de letra**

- **FR-014**: En su turno, el jugador MUST poder pedir la siguiente letra no visible de la palabra actual, en orden de izquierda a derecha.
- **FR-015**: Pedir una letra MUST terminar el turno de inmediato; el jugador MUST NOT poder adivinar en ese turno.
- **FR-016**: Las letras pedidas MUST verse solo en la pantalla de quien las pidió y MUST conservarse en sus turnos siguientes mientras siga en esa palabra.
- **FR-017**: El sistema MUST NOT permitir pedir la letra si con ella quedaría visible la palabra completa, y MUST explicar por qué la opción no está disponible.

**Información visible**

- **FR-018**: Cada jugador MUST ver de quién es el turno, actualizado sin recargar, y los cambios de turno MUST anunciarse al lector de pantalla.
- **FR-019**: Cada jugador MUST ver su propio avance y el avance del rival como número de palabras ocultas adivinadas sobre 4, sin ver las letras, intentos ni pistas del rival.
- **FR-020**: Cada jugador MUST ver el historial en orden de sus propios intentos y pistas, donde cada entrada se distingue como acierto, fallo o pista mediante texto o icono, no solo por color.

**Fin de partida y revancha**

- **FR-021**: Gana el primer jugador que adivina las 4 palabras ocultas del rival; en ese momento la partida MUST terminar y no se aceptan más acciones de juego.
- **FR-022**: Al terminar, ambos jugadores MUST ver quién ganó y las dos cadenas completas.
- **FR-023**: Tras terminar, cualquier jugador MUST poder proponer revancha; el rival MUST ver la propuesta y poder aceptarla o rechazarla; si ambos la proponen, cuenta como aceptada. Si la rechaza, ambos MUST ver que no habrá revancha y volver al inicio, y la partida MUST cerrarse.
- **FR-024**: Al aceptarse la revancha, ambos jugadores MUST volver a la preparación en la misma partida, con cadenas, pistas, historial y avance vacíos.

**Conexión y privacidad**

- **FR-025**: Al recargar la página, el jugador MUST conservar su identidad, su cadena, el estado de confirmación, el turno, las palabras reveladas, sus pistas y su historial.
- **FR-026**: Si un jugador abandona la partida en cualquier fase de esta feature, se aplica la regla de la feature 001 (FR-018 de la spec 001): su lugar se pierde y el rival MUST ver que la partida terminó, sin ganador, con un botón para volver al inicio. Una recarga dentro del periodo de gracia no cuenta como abandono.
- **FR-027**: Las palabras ocultas del rival, y las letras no reveladas de la palabra actual, MUST NOT llegar al navegador del jugador hasta que las adivine o termine la partida. Lo mismo aplica a las pistas y el historial del rival.
- **FR-028**: Acciones repetidas o simultáneas (doble envío, confirmaciones a la vez) MUST procesarse una sola vez y en orden, sin dejar la partida en un estado incoherente.
- **FR-032**: Una partida en preparación, en juego o terminada MUST caducar tras 30 minutos sin ninguna acción de los jugadores; ambos MUST ver que la partida terminó, sin ganador, y quien abra su enlace o código después MUST ver el mensaje de partida inexistente.

**Interfaz**

- **FR-029**: La interfaz MUST estar solo en español, ser minimalista y centrada, con identidad visual propia (similar, no igual, a Contexto).
- **FR-030**: El jugador MUST poder alternar entre tema claro y oscuro; la elección MUST recordarse en el navegador, y sin elección previa MUST usarse la preferencia del sistema.
- **FR-031**: Todas las pantallas de esta feature MUST ser usables en móvil y escritorio, operables solo con teclado, accesibles con lector de pantalla y manejar los estados de carga, vacío, error y datos.

### Key Entities _(include if feature involves data)_

- **Partida**: la sala de la feature 001, que ahora pasa por las fases preparación, en juego y terminada; guarda a quién le toca, el ganador (si lo hay) y la propuesta de revancha.
- **Cadena**: 5 palabras ordenadas escritas por un jugador para que el rival las adivine; puede estar en edición o confirmada.
- **Progreso de un jugador**: posición actual en la cadena del rival, palabras adivinadas (0 a 4) y letras de pista reveladas en la palabra actual.
- **Entrada de historial**: acción de un jugador en su turno: intento acertado, intento fallido (con la palabra escrita) o pista (con la letra revelada).
- **Propuesta de revancha**: quién la propuso y si fue aceptada o rechazada.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Dos jugadores pueden escribir y confirmar sus cadenas y empezar a jugar en menos de 2 minutos desde que entran a la preparación.
- **SC-002**: Tras cualquier acción (acierto, fallo, pista, confirmación), ambos jugadores ven el resultado y el turno actualizados en menos de 1 segundo.
- **SC-003**: En el 100% de las partidas de prueba, ninguna palabra oculta, letra no revelada, pista ni intento del rival aparece en los datos recibidos por el navegador del jugador antes de que corresponda.
- **SC-004**: El 100% de las recargas durante preparación, juego o pantalla final devuelven al jugador al mismo estado.
- **SC-005**: El 100% de las comparaciones de prueba con variantes de mayúsculas, tildes y diéresis se resuelven como acierto, y las de ñ frente a n como fallo.
- **SC-006**: Al menos 90% de las personas de prueba completan una partida entera, incluida una revancha, sin ayuda.
- **SC-007**: Una persona que usa solo teclado y lector de pantalla puede completar una partida entera, sabiendo en cada momento de quién es el turno y el resultado de cada acción.

## Assumptions

- Se reutilizan la identidad por pestaña, el periodo de gracia por recarga y la regla de abandono de la feature 001.
- El historial muestra solo los intentos y pistas propios; no se muestra un historial de las acciones del rival.
- Las letras de pista son de la palabra actual; al acertarla dejan de aplicar y la siguiente empieza solo con la inicial.
- No hay límite de intentos ni de pistas por palabra, salvo que no se puede revelar la última letra.
- Las partidas siguen viviendo solo en memoria; pueden perderse al reiniciar el servicio.
- No se valida que las palabras existan en un diccionario ni que estén realmente relacionadas entre sí.
