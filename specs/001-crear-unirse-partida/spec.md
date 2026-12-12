# Feature Specification: Crear y unirse a una partida

**Feature Branch**: `001-crear-unirse-partida`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Crear y unirse a una partida. Un jugador crea una partida y recibe un código y un enlace para compartir. Un segundo jugador abre el enlace o ingresa el código y se une. Sin login: cada jugador se identifica solo con un apodo. Una partida admite exactamente 2 jugadores; interfaz solo en español, minimalista y centrada. Fuera de alcance: escribir las palabras y jugar la partida."

## Clarifications

### Session 2026-12-12

- Q: ¿Cuánto tiempo de inactividad debe pasar para que caduque una partida abandonada que sigue esperando al segundo jugador? → A: 30 minutos
- Q: Si un jugador cierra la pestaña o pierde su identidad con la partida ya en preparación, ¿qué ocurre con su lugar? → A: El lugar se pierde: no puede volver a entrar y el rival ve un aviso de que la partida terminó

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Crear una partida y esperar al rival (Priority: P1)

Un jugador entra a la página inicial, escribe su apodo y crea una partida. Recibe un código corto y un enlace para compartir, y ve una pantalla de espera con el código y un botón para copiar el enlace.

**Why this priority**: Sin una partida creada no existe nada más; es el punto de entrada del juego.

**Independent Test**: Se puede probar creando una partida con un apodo y comprobando que aparece la pantalla de espera con el código y que el botón copia un enlace válido.

**Acceptance Scenarios**:

1. **Given** el jugador está en la página inicial, **When** escribe un apodo válido y pulsa "Crear partida", **Then** ve la pantalla de espera con el código de la partida y el botón "Copiar enlace".
2. **Given** el jugador está en la pantalla de espera, **When** pulsa "Copiar enlace", **Then** el enlace queda en el portapapeles y se muestra una confirmación visible.
3. **Given** el jugador deja el apodo vacío o inválido, **When** intenta crear la partida, **Then** ve un mensaje claro que explica qué corregir y no se crea la partida.

---

### User Story 2 - Unirse con enlace o código (Priority: P1)

Un segundo jugador abre el enlace compartido (o ingresa el código en la página inicial), escribe su apodo y entra a la partida. Al unirse, el creador lo ve aparecer en su pantalla sin recargar y ambos pasan a la fase de preparación.

**Why this priority**: Es la otra mitad del flujo mínimo: sin unirse no hay partida de dos jugadores.

**Independent Test**: Con una partida creada, abrir el enlace en otra pestaña, escribir un apodo y verificar que ambas pantallas pasan a preparación y que el creador ve el apodo del rival sin recargar.

**Acceptance Scenarios**:

1. **Given** existe una partida con un solo jugador, **When** un segundo jugador abre el enlace y escribe su apodo, **Then** entra a la partida y ve la fase de preparación.
2. **Given** el creador está en la pantalla de espera, **When** el segundo jugador se une, **Then** el creador ve aparecer al rival y pasa a la fase de preparación sin recargar la página.
3. **Given** el jugador está en la página inicial, **When** ingresa un código válido y un apodo, **Then** se une igual que con el enlace.

---

### User Story 3 - Rechazo claro de uniones inválidas (Priority: P2)

Quien intenta unirse a una partida inexistente o ya completa ve un mensaje claro y una forma de volver al inicio.

**Why this priority**: Evita confusión y protege la regla de exactamente 2 jugadores, pero el flujo feliz funciona sin ella.

**Independent Test**: Intentar unirse con un código inventado y con el código de una partida ya completa, y verificar el mensaje en cada caso.

**Acceptance Scenarios**:

1. **Given** un código que no corresponde a ninguna partida, **When** alguien intenta unirse, **Then** ve un mensaje de error claro de que la partida no existe.
2. **Given** una partida con 2 jugadores, **When** un tercero intenta unirse, **Then** ve un mensaje claro de que la partida está completa y no entra.

---

### User Story 4 - Conservar la identidad al recargar (Priority: P2)

Un jugador que recarga la página sigue siendo el mismo jugador en su partida, sin volver a escribir su apodo. Dos pestañas del mismo navegador cuentan como jugadores distintos, para poder probar en local.

**Why this priority**: Evita perder la partida por una recarga accidental y permite probar con un solo navegador.

**Independent Test**: Recargar la pantalla de espera y la de preparación y comprobar que se mantiene la identidad; abrir el enlace en una segunda pestaña y comprobar que entra como jugador nuevo.

**Acceptance Scenarios**:

1. **Given** un jugador dentro de una partida, **When** recarga la página, **Then** vuelve a la misma partida con el mismo apodo y rol.
2. **Given** un jugador dentro de una partida en una pestaña, **When** abre el enlace de esa partida en otra pestaña del mismo navegador, **Then** se trata como un jugador distinto (puede unirse como segundo jugador).

---

### Edge Cases

- Dos jugadores intentan unirse a la vez al último lugar libre: solo uno entra; el otro ve el mensaje de partida completa.
- El código se escribe en minúsculas, con espacios o guiones sobrantes: se acepta igualmente si identifica a una partida.
- El segundo jugador usa el mismo apodo que el creador: se le pide elegir otro.
- El creador recarga la página mientras espera al rival: la partida sigue existiendo y recupera la pantalla de espera con su misma identidad.
- Se pierde la conexión mientras se espera: la pantalla indica el problema y se recupera al volver la conexión.
- La copia al portapapeles no está disponible: se muestra el enlace para copiarlo manualmente.
- La partida caduca tras 30 minutos de inactividad mientras espera al rival: el enlace o código pasa a mostrar el mensaje de partida inexistente.
- Un jugador cierra la pestaña durante la preparación: su lugar se pierde y el rival ve el aviso de partida terminada.
- Abrir un enlace de una partida a la que ya pertenece el propio jugador lo devuelve a su partida sin ocupar otro lugar.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Los usuarios MUST poder crear una partida indicando solo un apodo, sin registro ni login.
- **FR-002**: Al crear una partida, el sistema MUST generar un código corto, único y fácil de dictar, y un enlace compartible que lleva a esa partida.
- **FR-003**: El apodo MUST tener entre 2 y 20 caracteres visibles; si no cumple, el sistema MUST mostrar un mensaje claro y no continuar.
- **FR-004**: Los usuarios MUST poder unirse abriendo el enlace o ingresando el código en la página inicial, e indicando un apodo.
- **FR-005**: Una partida MUST admitir exactamente 2 jugadores; al unirse el segundo, la sala MUST cerrarse y nadie más puede entrar.
- **FR-006**: Si una partida está completa, quien intente unirse MUST ver un mensaje claro de que está completa.
- **FR-007**: Si el código no corresponde a ninguna partida, el sistema MUST mostrar un mensaje de error claro.
- **FR-008**: El apodo del segundo jugador MUST ser distinto al del creador (sin distinguir mayúsculas); en caso contrario se le pide otro.
- **FR-009**: Mientras espera, el creador MUST ver una pantalla de espera con el código y un botón para copiar el enlace, con confirmación visible al copiar.
- **FR-010**: Cuando el segundo jugador se une, el creador MUST ver su apodo sin recargar la página, y ambos MUST pasar a la fase de preparación.
- **FR-011**: Cada jugador MUST conservar su identidad (partida, apodo y rol) al recargar la página.
- **FR-012**: Dos pestañas del mismo navegador MUST contar como jugadores distintos.
- **FR-013**: Cuando dos personas intentan ocupar el último lugar a la vez, el sistema MUST aceptar solo a una.
- **FR-014**: Toda pantalla MUST manejar los estados de carga, vacío, error y datos, y ser accesible con teclado y lector de pantalla.
- **FR-015**: La interfaz MUST estar únicamente en español, con estilo minimalista y centrado e identidad visual propia.
- **FR-016**: La fase de preparación MUST mostrarse como destino final de esta feature; escribir palabras y jugar quedan fuera de alcance.
- **FR-018**: Si un jugador cierra su pestaña o pierde su identidad con la partida ya en preparación, su lugar MUST perderse: no puede volver a entrar y el rival MUST ver un aviso de que la partida terminó, con un botón para volver al inicio. Una recarga de página no cuenta como abandono (se aplica un breve periodo de gracia, a definir en el plan).
- **FR-017**: Una partida que sigue esperando al segundo jugador MUST caducar tras 30 minutos sin actividad del creador; quien abra su enlace o código después MUST ver el mismo mensaje que para una partida inexistente.

### Key Entities _(include if feature involves data)_

- **Partida**: sala de juego con código único, estado (esperando rival, en preparación) y hasta 2 jugadores.
- **Jugador**: participante identificado por una identidad propia de su pestaña y un apodo; tiene rol de creador o invitado.
- **Enlace de invitación**: dirección compartible que lleva a la partida mediante su código.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Un jugador puede crear una partida y ver el código y el botón de copiar en menos de 15 segundos desde que abre la página.
- **SC-002**: Un segundo jugador puede unirse desde el enlace en menos de 20 segundos.
- **SC-003**: El creador ve aparecer al rival en menos de 2 segundos desde que este se une, sin recargar.
- **SC-004**: El 100% de los intentos de unirse a una partida completa o inexistente muestran un mensaje específico y comprensible.
- **SC-005**: Ante intentos simultáneos sobre el último lugar, nunca hay más de 2 jugadores en una partida.
- **SC-006**: El 100% de las recargas de página conservan la identidad del jugador.
- **SC-007**: Al menos 90% de las personas de prueba completan crear y unirse a la primera sin ayuda.

## Assumptions

- Los jugadores usan un navegador moderno con conexión estable.
- El código tiene 6 caracteres alfanuméricos legibles (sin caracteres ambiguos) y no distingue mayúsculas.
- La identidad se conserva al recargar la página, pero vive solo mientras la pestaña esté abierta; cerrar la pestaña la pierde.
- Las partidas no se guardan de forma permanente; pueden perderse al reiniciar el servicio.
- El tema visual configurable (claro/oscuro) queda fuera de esta feature y se especificará aparte.
- Una partida abandonada sin segundo jugador caduca tras 30 minutos de inactividad (ver FR-017).
- La fase de preparación es solo una pantalla destino; su contenido se define en otra feature.
