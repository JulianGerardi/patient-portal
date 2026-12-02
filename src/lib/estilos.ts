/* Botón flotante de sólo ícono — los círculos que quedan sobre el contenido:
   el zoom del visor, las acciones al borde de Vitals y Radiography.

   Figma 4122:248298: caja blanca, borde gris finito y el **ícono en negro**,
   con el mismo hover que los botones con texto. Sólo acá: los kebabs de tabla
   y los íconos dentro de una card van sueltos, sin borde, como estaban.

   `BOTON_ICONO` (cuadrado) queda para los flotantes que no son redondos. */
export const BOTON_ICONO =
  'flex size-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink shadow-xs transition-colors hover:bg-surface-muted'

export const BOTON_ICONO_REDONDO =
  'flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-[0_2px_8px_rgb(0_0_0/0.12)] transition-colors hover:bg-surface-muted'

/** Ícono suelto dentro de una card o una tabla: sin caja, pero **en negro**.
    Un ícono que hace algo —el kebab, el history, el ojo— se dibuja con el
    mismo peso que el texto que acompaña; en gris parecía deshabilitado. */
/* En pantallas táctiles el área de toque crece a 36px con un ::after invisible, sin mover nada (AREA_TOQUE). */
export const AREA_TOQUE = "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1"

/* Un ícono que nombra algo (no una acción) va en cuadrado celeste: Pending task, notificaciones, bloques clínicos (README, 2026-11-30). */
export const CAJA_ICONO = 'flex shrink-0 items-center justify-center rounded-lg bg-info-bg text-dash-busy-fg'

export const ICONO_SUELTO =
  `${AREA_TOQUE} flex size-7 shrink-0 items-center justify-center rounded-md text-ink transition-colors hover:bg-surface-muted`

/* Un dato con ícono (Date of birth, Phone, Carrier…): ícono y rótulo en el mismo gris, el valor en negro (README, 2026-11-30). */
export const ICONO_DATO = 'size-3.5 shrink-0 text-ink-muted'
export const ROTULO_DATO = 'text-[11px] text-ink-muted'

/* El tacho, con un solo formato en toda la app (README, "el tacho va en rojo", 2026-11-27): rojo en reposo y fondo rojo
   claro al pasar el mouse. ICONO_TACHO es el de sólo ícono (una fila, un ítem), con Trash2 de 16 px; BOTON_BORRAR va
   sobre un `ui/button` secondary o ghost con texto (Remove, Delete, Discard draft). */
export const ICONO_TACHO =
  `${AREA_TOQUE} flex size-7 shrink-0 items-center justify-center rounded-md text-dash-bad-fg transition-colors hover:bg-dash-bad-bg`
export const BOTON_BORRAR = 'text-dash-bad-fg hover:bg-dash-bad-bg hover:text-dash-bad-fg active:bg-dash-bad-bg'

/* Contenedor de página del módulo de Patients (Dashboard, Scheduling,
   Billing, Patients y todo /patients/:id/*): a 1400px fijo, una pantalla de
   1920 o más dejaba una franja vacía a la derecha sin usar. El tope no
   desaparece del todo -a diferencia de Settings, que no tiene uno- porque
   varias de estas pantallas reparten contenido con `justify-between`: sin
   techo, en un monitor gigante esos huecos se estiran y la fila se ve rota,
   el mismo problema que ya está documentado (y resuelto con su propio tope)
   en `ClinicalMode.tsx`. `2xl:` sólo entra a partir de 1536px de viewport,
   así que no cambia nada en las pantallas de todos los días. */
export const ANCHO_PAGINA = 'mx-auto w-full max-w-[1400px] 2xl:max-w-[1800px]'

export const CONTENEDOR_PAGINA = `${ANCHO_PAGINA} px-4 py-6 sm:px-6`

/* Las pantallas de Settings ya están dentro de ANCHO_PAGINA (SettingsLayout): sólo el padding, el mismo de CONTENEDOR_PAGINA
   para que el contenido arranque en el mismo borde que el resto de la app (auditoría de normalización, 2026-11-20). */
export const PADDING_PAGINA = 'px-4 py-6 sm:px-6'

/* La card que va sobre el fondo gris de la página (los paneles del Dashboard, las cards del Patient Dashboard y de las
   pantallas del paciente): blanca, con sombra y **sin borde** (Julián, 2026-10-06). Las cards que van adentro de una de
   estas usan InnerCard (dashboard/primitives): borde fino y sombra suave. */
export const TARJETA_PANEL = 'rounded-lg bg-surface shadow-panel'

/* La card que va adentro de otra (InnerCard): stroke de medio pixel en un gris tenue y sombra suave, los dos en
   shadow-inner-card (Julián, 2026-10-06: "el stroke de las cards, un gris más tenue y la línea más finita"). */
export const TARJETA_INTERNA = 'rounded-lg bg-surface shadow-inner-card'

/* La card con barra de color a la izquierda (turnos, hallazgos, eventos del calendario, consentimientos): la interna con
   una barra de 3 px que sigue el redondeo; el color va aparte (border-l-<tono> o borderLeftColor). README, "Cards con
   barra", 2026-11-28. */
export const TARJETA_CON_BARRA = `${TARJETA_INTERNA} border-l-[3px]`

/* Lo elegido, abierto o aplicado (README, "Seleccionado", 2026-11-28). SELECCIONADO, en controles (pestañas, filtros,
   chips, segmentados, Today): azul pleno con texto blanco, como el botón principal. TARJETA_SELECCIONADA, en cards y
   filas (turnos, salas, cards clínicas, opciones de una lista): el celeste grisáceo y el stroke gris de Find patient. */
/** Opción de una respuesta (Yes / No, Negative / Positive): chip chico; la elegida con SELECCIONADO. */
export const CHIP_OPCION = 'h-7 rounded-md border px-3 text-[11px] font-medium transition-colors'
export const CHIP_OPCION_LIBRE = 'border-line bg-surface text-ink hover:bg-surface-muted'
export const SELECCIONADO = 'border-dash-blue bg-dash-blue text-white hover:bg-dash-blue-hover'
export const TARJETA_SELECCIONADA = 'bg-dash-count-bg shadow-inner-card hover:bg-dash-count-bg'

/* Botón de ícono que al pasar el mouse (o con el foco) muestra su caja y se abre con el texto adentro: Exit clinical Mode,
   Overwiev y las acciones del examen en Clinical Mode. El texto va en un span con ETIQUETA_EXPANDIBLE. */
export const BOTON_EXPANDIBLE =
  'group/btn flex h-9 shrink-0 items-center justify-center rounded-lg border border-transparent px-2 text-[13px] font-medium text-ink transition-colors hover:border-line hover:bg-surface hover:shadow-xs focus-visible:border-line focus-visible:bg-surface'
/* El texto está siempre en el DOM, sólo sin ancho: se abre con el hover o con el foco del teclado. El tope (128) apenas
   pasa la etiqueta más larga (View Problem List, 111): con más aire la animación tardaba en arrancar al cerrarse. */
export const ETIQUETA_EXPANDIBLE =
  'max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-150 ease-out group-hover/btn:ml-2 group-hover/btn:max-w-[128px] group-hover/btn:opacity-100 group-focus-visible/btn:ml-2 group-focus-visible/btn:max-w-[128px] group-focus-visible/btn:opacity-100'

/* Patrón de tablas (Julián, 2026-10-09; la guía son Locations, Employees y Patients): encabezado en banda gris con 11px
   Semibold gris; celdas en 13px Regular ink-soft; azul y Semibold sólo cuando la celda es un link. Lo usan DataTable y las
   tablas propias (role="table"). Ver design-system.md › Tablas.
   El marco no recorta (sin overflow-hidden): las listas de los SelectField de una celda se abren por encima de la tabla.
   Por eso las esquinas redondeadas las ponen el encabezado y la última fila. */
export const TABLA_TEXTO = 'text-[13px] text-ink-soft'
export const TABLA_MARCO = 'rounded-lg border border-line-row bg-surface'
export const TABLA_ENCABEZADO = 'min-h-11 items-center rounded-t-[7px] bg-surface-alt px-4 text-[11px] font-semibold text-ink-muted'
export const TABLA_FILA = `items-center border-t border-line-row px-4 py-2 last:rounded-b-[7px] ${TABLA_TEXTO}`
/* La tabla chica que va adentro de una card, un popover o un drawer (Code / Procedure, Apply credit): 36 px. */
export const TABLA_MINI_ENCABEZADO = 'flex h-9 items-center gap-3 bg-surface-alt px-3 text-[11px] font-semibold text-ink-muted'
export const TABLA_MINI_FILA = 'flex min-h-9 items-center gap-3 border-t border-line-row px-3 py-1.5 text-[12px] text-ink-soft'
export const TABLA_LINK = 'truncate font-semibold text-dash-blue hover:underline'

/* Lienzo de los charts (Overview, Dental assessment, Intra/Extra oral): blanco con el punteado del frame, con tokens
   (clinical-mode.md, 2026-11-28). */
export const LIENZO_CHART = 'bg-surface bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-[length:16px_16px]'
