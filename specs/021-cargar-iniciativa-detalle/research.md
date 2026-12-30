# Research: botón "Cargar iniciativa" en el pie del objetivo

## Cómo abrir el mismo formulario

- **Decisión**: subir `isFormOpen` de `ObjetivoIniciativas` a `ObjetivoDetalle` y pasarlo por props. El formulario y su `onSaved` quedan donde están.
- **Motivo**: un solo formulario para el "+" y el botón (FR-002).
- **Descartado**: un segundo `IniciativaFormPanel` en el detalle (duplica el guardado); una `ref` imperativa (patrón que el repo no usa para esto).

## Cuándo se muestra

- **Decisión**: `canCreateIniciativa && objetivo && !names.error`.
- **Motivo**: es cuando existe el "+". Con error de los maestros, el cuerpo no se dibuja y el botón no tendría qué abrir.

## Estado al cambiar de objetivo

- **Decisión**: cerrar el formulario cuando cambia `objetivoId`.
- **Motivo**: antes el estado se perdía al desmontarse la sección; al subirlo hay que conservar ese efecto.

## Estilo y orden

- **Decisión**: "Cancelar", "Editar", "Cargar iniciativa", con el estilo de "Cargar tarea".
- **Motivo**: es el botón equivalente en el detalle de la iniciativa (cargar un hijo), y lo distingue de "Editar".
- **Descartado**: primario azul (dos botones iguales juntos); secundario (no sería "bien visible").

## Estilo compartido

- **Decisión**: mover la constante a `shared/createChildButtonStyle.ts` y usarla en ambos detalles.
- **Motivo**: no duplicar constantes. El detalle de la iniciativa no cambia a la vista.
- **Descartado**: copiar la constante en `ObjetivoDetalle`.

## Texto

- **Decisión**: `strings.IniciativaNew` ("Cargar iniciativa"), ya existente.
