# Portal del paciente · original vs rediseño

Relevado el 2026-12-02 en https://clinicapruebasqa12.test.confidentally.com/portal/ **en modo sólo lectura**: se
recorrieron pantallas, se abrieron modales y se leyeron textos, sin confirmar ni enviar nada. Lo que no se pudo ver
sin ejecutar una acción está marcado como **inferido**.

## 1. Flujos del original

### Acceso
| Ruta | Qué hace |
| --- | --- |
| `/portal/login` | Email + contraseña. "Forgot password?" y alta. |
| `/forgot-password` → `/confirm-forgot-password` | Email → código (6+ caracteres) + nueva contraseña. |
| `/check-phone` | Alta, paso 1: "Enter your Patient Number". |
| `/check-email` | Alta, paso 2: código por mail, con "Resend code". |
| `/set-password`, `/confirm-signup` | Alta, paso 3: contraseña y confirmación. |
| `/select-patient` | Tutor con varios pacientes a cargo: "Select a patient". |

Reglas de contraseña: 8+ caracteres, mayúscula, minúscula, número y carácter especial. El email no admite mayúsculas.

### Overview (`/`)
- Historia clínica en 4 acordeones: Medication, Past Surgery and Hospitalization, Medical Conditions, Allergies.
  El paciente agrega, edita y borra (borrar pide "Are you sure you want to delete this condition?").
- Questionnaires, Treatment Plans Pending Review, Appointments (Confirm / Cancel → "Cancel appointment?" con
  "Keep appointment" / "Yes, cancel"), Documents, Referrals.
- Insurance: Order, Carrier, Plan, Subscriber, Relation to Subscriber, Coverage Period.

### Documents (`/documents`, `/documents/[id]`)
- Tabla con búsqueda y paginación.
- Visor: View PDF, Reject (AlertDialog "Are you sure you want to reject this document?…") y Sign Document
  (firma con "Adopt Signature", dibujo y vista previa).

### Questionnaires (`/questionnaires`)
- Grupos "Encounter" y "Patient History". Workflow por pasos: "Save Step", toast "Step saved", "N steps completed".
- Tipos de pregunta: sí/no, opción única, múltiple, rango numérico, texto, un diente o varios (Teeth Diagram,
  Permanent/Pediatric, numeración universal 1–32 y A–T) y superficies.

### Treatments (`/treatments`, `/treatments/[id]`)
- "Dental Treatment Plan & Informed Consent". Casos con Accept Case / Discard Case.
- Aceptar envía los consentimientos. Descartar: "You will no longer be able to choose it." Descartar el último
  "will complete the treatment decisions for this group".
- Tabla de procedimientos: CDT, Tooth/Area, Phase, Amount, Pris Ins, Patient. Totales: case total, deductible,
  write-off, insurance payment, guarantor portion.
- **Inferido:** aceptar un caso descarta automáticamente los otros pendientes del mismo plan.

## 2. Anomalías del original

- `/appointments` y `/profile` están enlazados pero dan **404**.
- Al expandir Medication desaparece la card de Medical Conditions.
- La campana no hace nada (en el JS hay "Review and sign" y "Dismissing alerts is not available yet").
- El avatar no abre menú (no hay cerrar sesión visible ni cambio de paciente).
- Typos: "Treatments Plans" (sidebar), "Check yout email". El campo de Patient Number tiene placeholder
  "Enter your phone".

## 3. Jira (proyecto CON)

- **CON-3241** (épica Appointment Patient Portal): CON-3242 turno `proposed` por la secretaria → el paciente lo
  confirma (CON-3293, pasa a `booked`); CON-3244 el paciente cancela con modal de confirmación; CON-3491 el widget del
  Home muestra sólo turnos de hoy en adelante y nunca Waitlist.
- **CON-3189** (Treatment Decision): CON-3190 sólo planes PRESENTED; CON-3191 aceptar descarta las otras opciones del
  grupo (ya no es inferido); CON-3192 descartar, con mensaje distinto si es la última. Textos de modales y toasts tal cual.
- **CON-3628** cuestionarios en dos secciones: Encounter (Chief Complaint, Triage; sólo con encuentro activo) y
  Patient History (Family, Oral, Social History; siempre visibles, última versión).
- **CON-3171** (UX, cancelado): pendientes del paciente, Treatments con tabs para comparar opciones, historial de
  cuestionarios. No se aplicó; queda para decidir.

## 4. Decisiones del rediseño (2026-12-02, segunda vuelta)

Criterio de Julián: **sólo lo que tiene el original**; lo demás lo decide él. Todo con piezas de red-clone.

| Tema | Rediseño |
| --- | --- |
| Login | Ilustración del original (dentista · paciente · asistente) rearmada en SVG sobre el gradiente del login de red-clone; sólo se anima el pulso de la línea central, del asistente al dentista (`components/auth/Atencion.tsx`). |
| Header | Campana ("Review and sign", documentos pendientes), Log out y el usuario, como el original. |
| Menú | Overview, Documents, Questionnaires, Treatment plans; sin contadores; activo y hover se deslizan como `PatientSidePanel`. |
| General / Contact | `InfoBlock` de `PatientSidePanel` sin lápiz; el panel baja hasta el final del contenido (`lg:self-stretch`). |
| Overview | Historia clínica (`ClinicalPopover` de red-clone, sólo lectura: ver 4c), Questionnaires, y Appointments (`TarjetaTurno`) · Documents · Referrals. |
| Documents | Búsqueda + tabla; sin pestañas. Visor: View PDF, Reject, Sign Document. Firma: Draw + vista previa + "Adopt Signature". |
| Treatment plans | Columnas y totales del original (CDT, Tooth/Area, Phase, Amount, Pri Ins, Patient · Case total, Insurance payment, Guarantor portion). |

Se sacaron: página Appointments, menú del avatar, "To do" de la campana, Upcoming, "Treatment plans to review",
Insurance, pestañas de Documents, "Before you decide", bajadas de las páginas y el checkbox de la firma.

## 4b. Acceso según Figma Flows (2026-12-02, tercera vuelta)

Fuente: Figma "Confidentally · Flows" (`TPh6NE9d4skn0BdId26UTR`), "Patient Portal — Login" (105:16774),
"Auth — Forgot Password" (105:17070) y "Component — Error Messages" (105:16602).

| Pantalla | Rediseño |
| --- | --- |
| Login | Email (`example@example.com`), Password con ojo, "Forgot your password?", Login deshabilitado hasta completar. Error en línea: "Incorrect email or password." con ambos campos en rojo. |
| Login después de cambiar la clave | "Hi! Welcome" / "Login to your account", email fijo. |
| Sign up 1 | "Enter your Patient Number" → Confirm. Toasts: "We could not find a patient record…" y "An account already exists for this patient number…". |
| Sign up 2 / Forgot 2 | "Check your email" (ícono verde) → Verification code, "Verify code", "Resend code". Toast "The verification code is incorrect." |
| Sign up 3 | "Hi! {nombre}" / "Create your account", email fijo, Password → Register. Error en línea "Please choose a stronger password." |
| Sign up 4 | "Welcome!" / "Your account has been set successfully" → "Go to dashboard". |
| Forgot 3 | "Hi! {nombre}" / "Create new password", New password + Repeat password → Confirm → login con el email fijo. |

Se sacó el indicador de pasos, la lista de reglas de la clave y los botones Return: Figma no los tiene.

**Platform Design** (`9fYLxX9hlTj5unFthG4bBg`): el flujo del portal está en la página **🌐 Patient Portal** (sección
"Patient Portal", 3751:76505: 4 Home, Questionnaire y 2 Treatment plan; y "Patient Portal — Expired link"). Las tarjetas
de Treatment Plan (3962:460050) y un "Overview (Desktop)" están en **🧪 Pruebas**, lejos del resto (x −30006).

## 4c. Cuarta vuelta (2026-12-02)

| Tema | Rediseño |
| --- | --- |
| Login | Globo de puntos que gira (`components/auth/Globo.tsx`, canvas) con grilla, ciudades que laten y arcos de red con un cometa, según la referencia de globestudio.app (MIT) que pasó Julián; rearmado acá porque su componente React es un iframe a su sitio. Puntos de tierra en `components/auth/mapa.ts` (esfera de Fibonacci filtrada con los países de dotted-map). El pulso sube asistente → paciente → dentista y el paciente late sólo cuando el pulso lo toca (t = 0.30). Fotos `.webp` desde los recortes de 1024 px de Figma Flows. |
| Select patient | Lista de `LocationSelector`: `useHoverFluido` + `Deslizador`, avatar, nombre · relación, número · edad. |
| Notificaciones | Campana de red-clone (últimas 5, "Mark all as read", "View all notifications") y página `/notifications` copiada de red-clone (Inbox / Unread). Datos en `data/notificaciones.ts`. |
| Historia clínica | Sólo lectura: la maneja el dentista. `ClinicalPopover` sin `onAdd/onEdit/onDelete` no muestra lápiz, tacho ni "Add" (divergencia mínima de red-clone: los handlers son opcionales). |
| Documents | `ui/data-table` (sin íconos en filas) y el visor `ui/document-viewer` + `ui/document-sheet` de red-clone. |
| Treatments | Procedimientos en `ui/data-table` compacta; sin la caja con ícono en la lista. |
| Questionnaire | Según Figma 3684:59647: breadcrumb, columna de 288 px con tarjetas Encounter / Patient History y pasos, estado vacío "No Questionnaire Selected". Se sumaron Triage y Oral History para tener los dos grupos con más de uno. |

`ui/data-table` arrastraba ~115 archivos por `ledger/LedgerRowDetail`; acá ese archivo es un stub con sólo `BotonExpandirTodo`.

## 4d. Quinta vuelta: flujo completo de Figma (2026-12-02)

Pedido de la sesión "Componente mal en Figma" (aprobado por Julián): alinear con la sección Patient Portal de Platform
Design (3751:76505, Home 3908:62011 · 3817:862863 · 3675:61181 · 3862:234839, Questionnaire 3684:59647, Treatment plan
3788:853727 / 3804:860445, Expired link 3864:277208). Julián pisó a Figma donde chocan (ver la columna).

| Tema | Rediseño |
| --- | --- |
| Home | Questionnaire en cards de igual ancho (2 columnas, 3 desde 1280 px, para que barra, texto y botón no se separen en pantallas anchas; InnerCard con estado, tiempo estimado o "x of y steps completed" y Start / Continue / View; los completos al final). Documents con todos los estados, Alert "{n} documents waiting for your review", Sign / Review. Referral con especialista, quién deriva y "Expiration Date". En las cards de Documents y Referral el dato ("Assigned: …", "Expiration Date: …") va debajo del título y la pill junto al botón. Appointments, Documents y Referral sin "Show more": cada lista scrollea adentro (`ListaScroll`, hasta 26rem, región con foco por teclado). Appointments es una agenda plegable (`TurnoAgenda`): cada turno es una fila con la fecha en un cuadrito, motivo, hora, pill y barra de estado, y debajo profesional, lugar, calendario/mapa y Cancel/Confirm. Referral también es plegable: arriba avatar, especialista, especialidad y pill (Julián sacó el punto verde), y debajo "Referred by", "Sent" y "Expiration Date". Las dos usan `FilaPlegable`, que arranca **abierta** (chevron para arriba) y el paciente la cierra si quiere (Julián, 2026-12-03). Julián cambió el expandir/colapsar todo por filtros: Appointments, Documents y Referral llevan en el encabezado el `FilterMenu` de la app (sm, como en el Dashboard). Filtran Appointments por Status y Provider, Documents por Status y From, y Referral por Status y Specialty. Cada opción muestra cuántas hay, el contador del título cuenta lo filtrado y, si no queda nada, aparece "No results match your filters". Documents ya no lleva "View all": el panel muestra todos los documentos con filtro, y la tabla completa (búsqueda, formato, descarga) está a un clic en el menú lateral (Julián dejó la decisión, 2026-12-03). Questionnaire lo conserva. El mock suma 4 turnos (t7–t10) y 3 derivaciones (r2–r4) (Julián, 2026-12-03). Vacíos con los textos de Figma. El turno Proposed dice "Confirm". |
| Documentos | Nuevo estado **Expired** (rojo, sin acción; el detalle avisa que ya no se puede firmar). |
| Firmar | **Julián: como en la app.** `components/portal/FirmarDialog.tsx` es el "Login to sign document" de red-clone (email + contraseña); sin lienzo para dibujar la firma. |
| Treatment plans | **Julián: como Treatment plans de la app.** La lista usa la `PlanCard` de red-clone (avatar, estado, banda gris con barra de avance, Presented on / Total amount), no la lista de Figma. El detalle va con Tabs por opción y el documento "Dental Treatment Plan & Informed Consent" en `DocumentSheet`, Discard / Accept abajo. |
| Menú del paciente | Colapsable como `PatientSidePanel` de red-clone: 218 px ↔ riel de 60 px con íconos y tooltips; General / Contact quedan en un popover (IdCard). |
| Questionnaire | **Julián: sin stepper.** El formulario dice "Step n of N · nombre". La columna es una sola Card con hover fluido: grupos Encounter / Patient History en mayúsculas y filas con ícono, estado, pasos y barra de avance. |
| Link vencido | Ruta pública `/appointment-link-expired` ("Appointment link invalid"). |
| Login | Mapa más grande y con opacidad; las personas salen de los puntos del mapa. Pin estilo Google Maps con el ícono de Confidentally: al tocarlo salen los globos. Julián eligió la variante del globo con ciudades (asistente en São Paulo, paciente en Nueva York, dentista en Madrid) y le sumamos 24 globos chicos de pacientes (ícono de persona) y dentistas (`ToothIcon` de red-clone) por todo el mundo, sutiles (opacidad 0.75 en la cara visible) y con puntos que laten de a uno: el portal es global. Se borraron las variantes del pin central y del mapa plano. |

Fuera, como se acordó: el header "Hi! Dentist Sarah", el usuario "Sarah Stone, Dentist", Insurance / Ledger /
Relationships & Billing, el botón Clinical Mode y los lápices de General / Contact.

## 4e. Sexta vuelta (2026-12-02)

| Tema | Rediseño |
| --- | --- |
| PDFs | **Julián: no estaban alineados al diseño de PDFs.** Los documentos usan las plantillas de red-clone (`src/pdfs/marco.ts` y `plantillas.ts`, copia de origin/main) en `ui/document-html`, como la app: encabezado con la clínica a la izquierda y quién emite + "Rótulo: valor" a la derecha, títulos azules sin número, sin cajas. Clinical note → `clinical-note`; consentimientos → `procedure-consent`; plan → `treatment-acceptance` / `treatment-refusal`. Los formularios de recepción (Medical History Update, HIPAA, Financial Policy) no tienen plantilla en red-clone: se arman con los mismos bloques (`components/portal/hojas.ts`, tipo *Patient form*). |
| Overview | Paneles con `Panel` + `TITULO_PEGADO` + `Globo` del dashboard de la app. "Go to" no existe en la app: pasa a **View all →** (el de "View all notifications"). Las listas van con `ShowMore enCaja alPie` como Recent patients: el "Show N more" queda al pie y los tres paneles miden lo mismo. |
| Questionnaire | Vuelve el menú del paciente a la izquierda (Julián). Más aire: filas de 12 px, grupos separados, cabecera del formulario con línea abajo y "Step n of N" en una pastilla, preguntas a 680 px, pie separado. Con el menú, la lista y el formulario van lado a lado desde `xl`. |
| Treatment plan | Otra variante (Julián): el visor de documentos de la app a pantalla completa, como `/documents/:id`. Con varias opciones, las **Tabs** de la app (la recomendada con estrella) y una franja con Option, Visits, Total amount y Your estimated portion; Discard / Accept en el pie del visor. |
| Login | **Pensado para el paciente, sin el dentista (Julián).** El mensaje rota como el PITCH del login de red-clone ("Your visits, one tap away.", "Sign your documents from home.", "Your treatment plan, clearly explained."), con las barras y el aviso de la app. `?v=1`: la paciente en su ciudad y, en cada slide, lo que hizo sale de su punto del globo; las clínicas de Confidentally son puntos que laten y muestran su globo al pasar el mouse. `?v=2`: vitrina con las piezas reales del portal (Appointments con Confirm, Documents con Sign, la PlanCard) sobre el globo tenue. |
| Questionnaire (2) | Sin breadcrumb ni subtítulo (Julián). La pregunta de dientes usa el dibujo de arcadas de la app (`ArcadaAnatomica`, Teeth & surface de red-clone): el diente tocado queda en azul y abajo van Chips "Tooth N" con ✕, como `AreaRadiografia`; sin pills ni la grilla de números. Dentición permanente. |
| Login (2) | **Julián: sin la foto de la paciente ni el mundo, sin el aviso ni las barras de abajo.** Una sola ilustración (se borraron `?v=2`, `Globo.tsx` y `mapa.ts`): el mensaje que rota, más abajo y pegado a los avisos, y seis avisos de la campana (`data/notificaciones`, en corto: Document to sign, Appointment proposed, New questionnaire, Treatment plan ready, Referral sent, Appointment confirmed) que salen del ícono de Confidentally del medio, de a uno, y vuelven a él en un ciclo de 9,6 s. Con movimiento reducido quedan quietos en su lugar. |
| Login (3) | **Idea de Julián:** el perfil del paciente en el medio (círculo azul con la persona); los seis avisos entran de arriba y de abajo, alternando, y se guardan en el perfil, que los cuenta con el globo rojo de la campana. Cuando llegan todos, el perfil pasa a verde con el tick y el mensaje cambia de "Your care, all in one place." a "Your visits, one tap away."; a los 3,4 s vuelve a empezar. Con movimiento reducido queda el perfil en verde. |
| Alineación (video de Julián) | En el visor, el aviso pasa de la cabecera (a todo lo ancho, como en red-clone) al cuerpo, con los bordes de la hoja de 210 mm (`SOBRE_HOJA` en `piezas.tsx`), en documentos y planes. Cuestionario: la pregunta ya no es `<legend>` (no tomaba el gap y quedaba pegada a las opciones); ayuda debajo con 2 px; Yes/No, opciones y la escala 0–10 ocupan el mismo ancho (la escala reparte los números en columnas iguales). |
| Preguntas como la app | **Julián: "¿los select funcionan así en nuestra app?" No.** En red-clone (Clinical mode › Workflows, los mismos Chief Complaint y Triage) cada pregunta es `QuestionBlock`: card con barra a la izquierda (azul si está contestada, gris si no), la pregunta en 12 px, el tipo en mayúsculas (`TIPO_PREGUNTA`) y "(optional)" en las no obligatorias; opciones, Yes / No y la escala 0–10 son chips (`CHIP_OPCION`, el elegido en azul, tocarlo de nuevo lo saca); el texto, el `control` de los formularios. Se sacaron las tarjetas con radio y checkbox. Los dientes siguen con la arcada + Chips. |
| Overview (3) | **Julián: los textos de Appointments, Documents y Referral no medían lo mismo que Questionnaire.** Las cards de Questionnaire pasan a la escala de `TarjetaTurno` (nombre 12 px semibold, detalle 11 px). Los pasos hechos van como el Progress de los workflows de la app (`WorkflowProgress`): `BarraAvance` (3 px, azul en curso, verde completo; ahora en `piezas.tsx`, la usan también Questionnaires y Treatments) y debajo "N of M steps completed" (más los minutos si no empezó). |
| Menú de la app (opción, descartada) | Se probó `?menu=app` con el rail de `layout/Sidebar` de red-clone; Julián prefirió el menú en el panel del paciente, como estaba. Se borró. |
| Banner global de tareas | **Julián: la notificación de Documents, global como en la app madre, para que el paciente vea siempre qué tiene que hacer y firmar.** `layout/NotificationBanner.tsx` es copia de red-clone (franja ámbar debajo del topbar, una tarea por vez con ‹ › y "1 of N", la acción, flecha para achicarla y X que la saca del banner con "Moved to notifications."). Las tareas salen del estado real (`data/tareas.ts`): primero los documentos por firmar, después turnos propuestos, planes por decidir y cuestionarios sin enviar (los empezados antes); al firmar, confirmar o enviar se van solas. El aviso "N documents waiting for your review" del panel Documents del Overview se sacó: ahora vive en el banner. |
| Banner alineado al topbar | **Julián: el ícono del banner en línea con el logo RD, y la flecha y la X con el avatar.** El banner ocupa todo el ancho pero su contenido va en el mismo `ANCHO_PAGINA` + `px-4 sm:px-6` que el topbar (prop `interior`): el ícono en una caja del ancho del logo y el grupo de la derecha con `mr-1`, así los centros coinciden (1440 px: 62/1380; celular: 34/343). En celular la acción pasa debajo del título como link, porque al lado no entraba. |
| Marca | **Julián pasó el logo de Confidentally (2026-12-03).** `portal/MarcaConfidentally.tsx` lo dibuja en vector: tres arcos abiertos a 45° con el degradé #1d56bc → #35a7e0. Está en el favicon (`public/favicon.svg`, y de ahí salen `favicon-32.png` y `apple-touch-icon.png` con fondo blanco) y en el centro de la animación del login. Ahí el círculo es blanco, de 144 px, con la C de 112 px. Los arcos son concéntricos con el círculo (viewBox centrado en el centro de los arcos): centrada por el contorno o corrida a ojo, Julián la seguía viendo desalineada y el globo de avisos de 32 px; antes era azul con el ícono de persona. Cuando llegan todos los avisos se pone verde con el tick. La versión gris al pie del menú lateral se sacó (Julián). |
| Cuestionario enviado | **Julián: alinear el tick con "Back to the list", agrandarlo y darle una animación sutil.** El bloque (tick 56 px, título y botón) va centrado en la card como el "No Questionnaire Selected" (`h-full min-h-[420px]`). El tick entra con el salto de un paso completo (`paso-check`), suelta un anillo azul (`estrella-anillo`) y se dibuja (`tilde-dibuja`); sin movimiento si el sistema lo pide. |
| Celular | **Julián: el paciente lo va a usar sobre todo desde el celular.** Recorrido entero a 375 px (y 768 / 1440 para no romper nada): banner con el título en dos líneas y botones con 44 px de alto para el dedo; menú del paciente en grilla de 2×2 en vez de una tira que escondía Treatment plans; Documents en tarjetas (las del Overview, `TarjetaDocumento`) con su buscador, porque la tabla no entraba; en el visor, volver sólo con la flecha y los botones de abajo a todo el ancho; el membrete de los PDF en columna (se pisaba) y la tabla de procedimientos más compacta (escondía la columna Fee); en el cuestionario, "All questionnaires" arriba, se baja directo al formulario y al cambiar de paso, y chips de 36 px; campos a 16 px en pantallas táctiles para que el iPhone no haga zoom; la campana no toca el borde. `ui/document-viewer` y `ui/document-html` cambiaron acá: llevarlos a red-clone. |
| Cuestionario enviado (2) | **Julián: "el paciente tiene que ver siempre lo que completa; si ya contesté una pregunta no puede desaparecer, es la misma lógica que Treatment".** Al enviar ya no aparece la pantalla del tick (la fila de arriba queda como historia): el cuestionario sigue abierto en sólo lectura (`Respondido`) con el nombre, la descripción y la pill "Completed", y abajo cada paso con sus preguntas en tarjetas con barra (verde si se contestó; "Not answered" en gris si no). Los dientes se leen "Tooth N". Abajo, Close. El aviso "… submitted. Thank you!" sigue saliendo abajo a la izquierda. Volver a abrirlo desde la lista (View) muestra lo mismo. |
| Overview (4) | **Julián: "dividir en el Overview lo que es Encounter de Patient History, como cuando ponemos View all".** El panel Questionnaire separa sus cards en dos bloques con su título en mayúsculas (ENCOUNTER y PATIENT HISTORY), igual que la columna de `/questionnaires`. Si un grupo queda vacío dice "Nothing to answer for your next visit." o "Your health history is up to date.". |
| Cuestionario enviado (3) | **Julián (grabación de Records › Treatment de la app): "que se vean todas las preguntas como en Treatment".** El enviado deja de mostrar la respuesta como texto: queda como `TreatmentPanel` de red-clone. Cada paso es una fila plegable (chevron, nombre, círculo verde de paso guardado), todos abiertos al entrar, y adentro las mismas tarjetas de pregunta del formulario (`PreguntaCampo` con `soloLectura`): todas las opciones a la vista con la elegida en azul, la barra en verde si se contestó, el dibujo de arcadas con el diente marcado y sin poder cambiar nada. Lo que no se contestó dice "Not answered". |
| Formulario (2) | **Julián: "sí, hacelo" (el formulario también como Records › Treatment).** Ya no va de a un paso: todos los pasos a la vista en filas plegables, abiertos al entrar, con sus preguntas para contestar. Se fueron "Step n of N", Save Step, Return y el aviso "Step saved". Un paso lleva el círculo verde cuando tiene lo obligatorio contestado. Las respuestas se guardan solas ("Draft saved", WCAG 3.3.7) y los pasos listos del principio suman en "x of y steps completed" de la lista. Abajo, Close y Submit: si falta algo obligatorio se abren los pasos que lo tienen, se marca "This question is required." y se baja a la primera. Enviado, es la misma vista en sólo lectura con la pill Completed. |
| Formulario (3) | **Julián: "poné para colapsar y descolapsar todo".** Arriba a la derecha de los pasos va el botón del Ledger de la app (`BotonExpandirTodo`): "Collapse all" desde que hay uno abierto y "Expand all" mientras quede alguno cerrado. Con todo cerrado queda sólo "Expand all". Sale en el formulario y en el enviado, si el cuestionario tiene más de un paso. |
| Celular (2) | **Julián aprobó A + B + C de `celular-propuesta.md` (2026-12-11).** Sólo por debajo de 768 px (`md`); tablet y escritorio quedan igual. **A:** barra fija abajo (Home, Documents, Questionnaires, Plans) con el globo rojo de pendientes de cada una (documentos por firmar, cuestionarios sin enviar, planes por decidir); no sale en el visor de un documento ni de un plan, que tienen su propia barra. Se esconden la card del paciente y Log out de arriba: el avatar abre un drawer "Patient information" con General, Contact y Log out al pie. Los avisos (toasts) suben por encima de la barra (`mobileOffset` en `ui/toaster`: llevarlo a red-clone si se usa allá). **B:** el Home arranca con "Needs your attention" (`store.pendientes`, todo lo pendiente aunque se haya sacado del banner): primero los turnos propuestos con Cancel / Confirm ahí mismo, después los documentos por firmar y el plan, y los cuestionarios juntos en una sola fila ("5 questionnaires to complete"). Las filas se tocan enteras (flecha a la derecha). Sin nada: "You're all set". El banner de tareas no sale en el celular. Orden en el celular: Needs your attention, Appointments, Documents, Questionnaire, Referral y la historia clínica al final. **C:** sin scroll adentro de las listas: se ven 3 y abajo "See all 7 documents" (a su pestaña) o "Show all 6 appointments" / "Show less" ahí mismo si no tiene pestaña; las filas de turnos y derivaciones arrancan cerradas. Overview pasa de 2.929 a ~2.700 px y el contenido de cada pestaña empieza a 88 px del borde (antes ~470). |
| Celular (3) | **Julián aprobó D + F (2026-12-11).** Sólo por debajo de 768 px. **D:** todo lo que se abre encima sube desde abajo como hoja, con manija (`ui/agarre-hoja`): se arrastra para abajo y pasados 80 px cierra (como Escape); si no, vuelve. Vale para `ui/drawer` (Patient information), `ui/dialog` (firmar, `ConfirmDialog` de cancelar turno, aceptar o descartar un plan) y el menú de `FilterMenu`, que en el celular es una hoja a todo el ancho con opciones de 43 px y el fondo oscurecido (`.hoja-celular` en `index.css`). En las hojas los botones van a lo ancho y de 40 px. Firmar: el lienzo pasa a 224 px de alto y toma la medida con la que se ve, así el trazo ya no se estira. **F:** en un plan con varias opciones, la card se toca entera (con el círculo de opción única) y abajo queda un solo Accept que dice cuánto ("Accept · $1,650") con "Selected: …" arriba; los botones View details / Accept de cada card no salen en el celular. Cambian copias de red-clone (`ui/drawer`, `ui/dialog`, `ui/confirm-dialog`, `ui/filter-menu`, `ui/toaster`): todo con `max-md:` y comentado "Portal:"; el escritorio queda igual. |
| Celular (4) | **Julián aprobó E + G (2026-12-11).** Sólo por debajo de 768 px. **E:** en "Needs your attention" lo que se resuelve (confirmar un turno, firmar) no desaparece de golpe: se corre a la derecha, se apaga y su lugar se cierra (`useConSalida` + `Saliente` en `piezas.tsx`; la fila que sale queda `inert`). Sin pendientes, un tilde que se dibuja, "You're all set" y el próximo turno reservado ("Your next visit: …"); si no hay, el texto de antes. **G:** en el cuestionario, mientras no está enviado, el pie (Close / Submit) queda fijo arriba de la barra de abajo con una barra de avance y "N of M answered". Al elegir una opción única (single, yes/no, número), si la pregunta siguiente quedó en la mitad de abajo de la pantalla, baja sola hasta ella (no en selección múltiple ni texto, donde se sigue escribiendo o eligiendo). Con movimiento reducido no hay animaciones y el salto es instantáneo. |
| Celular (5) | **Julián aprobó H + I + J de la referencia de OSDE (2026-12-11, `osde-referencia.md`).** Sólo por debajo de 768 px. **H:** el Home arranca con una banda del color de la clínica, "Hi, Liseth!" (el nombre de la cuenta; si se mira a un hijo, "You're viewing Mateo's portal.") y la tarjeta del paciente montada sobre la banda: nombre, número, clínica, "View details" (abre Patient information) y "Switch patient" (a `/select-patient`) si la cuenta tiene más de uno (`components/portal/paciente.tsx`). **I:** quinta pestaña **More** (`/more`, `pages/More.tsx`) en lugar del avatar del topbar: *My account* (Patient information, Switch patient, Notifications con las no leídas) y *Your clinic* (llamar, cómo llegar en Google Maps en otra pestaña, mail, con los datos de `CLINICA`), y al pie Log out. Llamar / cómo llegar / mail no están en el original: los pidió Julián al elegir la referencia. **J:** la pestaña activa va en negrita con un punto abajo, sin el fondo; las etiquetas a 10,5 px para que "Questionnaires" entre a 320 px. `InfoBlock` y `datosDe` pasaron del shell a `paciente.tsx`. |
| Celular (6) | **Julián aprobó K + L de la referencia de OSDE (2026-12-11).** Sólo por debajo de 768 px. **K:** `/appointments` (`pages/Appointments.tsx`) a pantalla completa, sin la barra de abajo: flecha atrás, título y pestañas `ui/tabs` *Upcoming* / *Past* con el total. Upcoming = de hoy en adelante, como el Overview, con calendario, mapa, Cancel y Confirm; Past = antes de hoy, del más nuevo al más viejo, sin acciones. Waitlist fuera en las dos (CON-3491). Sin "pedir turno" porque el original no lo tiene. Se entra con "View all" en el panel de Appointments del Home, con "See all" al pie de la lista y desde More → Appointments. Los botones del turno y la confirmación de cancelar pasaron a `piezas.tsx` (`BotonesTurno`, `CancelarTurno`, `TONO_TURNO`) y los usan el Overview y esta página. **L:** arriba de Documents, Questionnaires (sólo en la lista, no con uno abierto) y Treatment plans, una card `Resumen` con lo que espera al paciente: "2 documents to sign", "5 questionnaires to complete", "1 plan to review"; sin nada, un tilde y "Nothing to sign. You're up to date." / "Nothing to complete right now." / "No plans waiting for a decision." |
| Celular (7) | **Julián aprobó M de la referencia de OSDE (2026-12-11).** Sólo por debajo de 768 px. Cuando no hay turnos (panel Appointments del Home y pestaña Upcoming de `/appointments`), debajo del vacío va `LlamarClinica` (`piezas.tsx`): "Call Red Dental Studio to book" con el teléfono, como el "Buscar en la cartilla" de OSDE, que abre la llamada (`tel:`). Upcoming vacío dice "Need a visit? Call the clinic and they'll book it for you." Sólo turnos: en documentos, cuestionarios, derivaciones y planes el paciente no tiene nada que hacer cuando están vacíos, así que no llevan acción. Probado pasando por un momento el turno de Mateo al pasado (el mock no tiene a nadie sin turnos). |
| Celular (8) | **Correcciones de Julián (2026-12-11), sólo por debajo de 768 px.** **Flecha atrás en cada título** (`BotonAtras` en `SectionHeader` y en Notifications, copia de red-clone marcada "Portal:"): vuelve a la pantalla anterior o, sin historia, al Home; con un cuestionario abierto vuelve a la lista. **More = sólo Patient information:** la página muestra el paciente (General, Contact) y su **Medical history**, que deja el Overview del celular: cuatro tarjetas (Medication, Allergies, Conditions, Surgeries, con su total) que eligen la categoría y la lista abajo, en vez de un popover por categoría; al pie Log out. Se van Appointments, Switch patient, Notifications y Your clinic (siguen en la tarjeta del Home, la campana y el vacío de turnos); "View details" de la tarjeta lleva acá y el drawer del paciente se borró. **Needs your attention en amarillo**, como el banner de tareas que reemplaza (`bg-warn-bg`, título y cajitas de ícono en `attn-fg`); sin pendientes vuelve al blanco. **Home:** cuestionarios y documentos como filas compactas que se tocan enteras (`FilaToque`, las mismas de Needs your attention): ícono, nombre, el estado abajo con una línea (pasos hechos o minutos; enviado o firmado con su fecha) y flecha; sin descripción ni botón. **Documents rediseñado:** buscador y los documentos agrupados en To sign / Signed / Expired and rejected, cada grupo con su total y una lista de filas compactas (la de To sign con el ícono de firma en amarillo); se quitó el resumen de arriba porque repetía el grupo To sign. **Cuestionario de a una pregunta:** mientras no está enviado, una pregunta por pantalla con el nombre del paso arriba, la pregunta más grande y las opciones a lo ancho (48 px); abajo, fijo, la barra, "Question N of M · K answered", Back y Next (Submit en la última). Next no avanza si la obligatoria está vacía; Submit con alguna sin contestar lleva a esa pregunta. Arranca en la primera sin contestar; entra deslizándose (`paso-entra` / `paso-vuelve`, como los pasos del drawer). Se quitó el salto automático de "Celular (4)". Enviado, sigue el acordeón de sólo lectura. |
| Celular (9) | **Correcciones de Julián (2026-12-11).** **Patient information con el paciente al medio** y el avatar **redondo**, como el perfil de OSDE (`CabeceraPaciente` en `components/portal/paciente.tsx`): avatar de 72, nombre, Active y "33 years · P87350035", centrados, y debajo General y Contact como estaban. Es una excepción pedida al avatar único de red-clone (cuadrado de esquinas redondeadas): sólo el del paciente. **Medical history vuelve al diseño de antes:** las cuatro cards del Overview con su `ClinicalPopover`, ahora una sola pieza (`HistoriaClinica`) que usan el Overview de escritorio y More en el celular; se fueron las tarjetas de categoría con la lista abajo de "Celular (8)". **El escritorio igual:** el panel del paciente lleva el avatar redondo y el número de paciente junto a la edad. |
| Celular (10) | **Bug de Julián (2026-12-11): no se podía salir del cuestionario.** Al retomarlo arranca en la primera pregunta sin contestar y abajo sólo había Back, que va a la pregunta anterior. Ahora, en el celular: **X arriba a la derecha** del cuestionario, siempre visible; en la primera pregunta Back pasa a ser **Close**; y la flecha del título, la X y Close **vuelven a donde estaba** (`useVolver` en `piezas.tsx`): al Overview si entró desde ahí, a la lista si lo abrió desde la pestaña, al Home si entró por un link. Escritorio sin cambios (Close vuelve a la lista). |
| Celular (11) | **Corrección de Julián (2026-12-11) a "Celular (9)": el círculo de OSDE era el botón del medio de la barra, no el avatar.** En la barra de abajo, **Patient** va al medio en un círculo azul elevado con el ícono de la ficha (`IdCard`, el mismo de Patient information en el panel colapsado), como la Credencial de OSDE; abre `/more` (título "Patient information"). Se va la pestaña More: Home, Documents, **Patient**, Questionnaires, Plans. **Patient information igual al escritorio:** la cabecera es la del panel del paciente de escritorio (avatar de 62 de red-clone, cuadrado de esquinas redondeadas, nombre, Active, "33 years · P87350035", centrados), luego General y Contact, y la Medical history con las cuatro cards y su `ClinicalPopover`, la misma pieza que el Overview de escritorio. Se deshizo la excepción del avatar redondo de "Celular (9)" en el celular y en el panel de escritorio. |
| Celular (12) | **Corrección de Julián (2026-12-12): el círculo Patient abre el menú del primero, el de "Celular (5)".** `/more` vuelve a ser el menú agrupado: *My account* (Patient information, Switch patient, Notifications con su globo), *Your clinic* (Call, Directions, Email) y al pie Log out + "Patient Portal · Confidentally". El título dice **Patient**, como la pestaña. **Patient information** pasa a su propia página, `/more/patient` (`pages/PatientInfo.tsx`), con flecha atrás al menú: la cabecera del panel de escritorio, General, Contact y la Medical history con sus cards y popover ("Celular (11)"); Log out queda sólo en el menú. "View details" de la tarjeta del Home lleva a esa página. |
| Celular (13) | **Pedido de Julián (2026-12-12): la historia clínica en My account, con el mismo estilo.** Debajo de Notifications, cuatro filas más del menú de la pestaña Patient: Medication, Past surgery and hospitalization, Medical conditions y Allergies, con su ícono, el total al lado del nombre (`Globo`), los ítems abajo en una línea ("Amoxicillin, Ibuprofen, …" o "Nothing recorded") y la flecha. Al tocarla se abre debajo el `ClinicalPopover` de sólo lectura, el mismo de las cards del escritorio; otro toque, Escape o tocar afuera lo cierra. Por eso la Medical history sale de Patient information (`/more/patient`), que queda con la cabecera, General y Contact. El Overview de escritorio sigue con sus cuatro cards. |
| Celular (14) | **Correcciones de Julián (2026-12-12).** **Sin globos rojos:** la barra de abajo ya no muestra lo pendiente de Documents, Questionnaires y Plans, y la fila Notifications del menú Patient tampoco (la campana de arriba sigue con su contador). **Cada categoría de la historia clínica abre su pantalla** en vez del popover de "Celular (13)": `/more/history/medication`, `surgeries`, `conditions`, `allergies` (`pages/MedicalHistory.tsx`), con flecha atrás al menú, el nombre de la categoría de título y una card con los ítems (nombre, estado con `Pill`, detalle y "Since"); sin ítems, "Nothing recorded". |
| GitHub Pages | Repo `JulianGerardi/patient-portal` y `.github/workflows/deploy-pages.yml` como el de red-clone (`vite build --base=/patient-portal/` con `VITE_HASH_ROUTER`, rama `gh-pages`): https://juliangerardi.github.io/patient-portal/ |
| Link | Build de una sola página (`vite.config.single.ts`, IIFE, imágenes en línea) publicado como Artifact. `sessionStorage` va en try/catch porque en el iframe del Artifact puede no existir. |

## 4f. WCAG 2.2: base AA + cuatro propuestas (2026-12-02)

**Julián, sobre las mejoras A–H del research: "no veo mucho la diferencia, deberían ser propuestas diferentes; me gustaría aplicar la WCAG".** Primero fueron cuatro propuestas en pestañas. Después se pasó a cómo lo hacen las demás apps, abajo. La firma escrita para descartar un plan (G) se sacó porque es una barrera.

**Base (todas las vistas, también Current), auditada con axe-core 4 sobre las 8 pantallas a 1440, 375 y 320 px. Resultado: 0 violaciones de WCAG 2.2 A/AA.**

| SC | Arreglo |
| --- | --- |
| 1.4.3 Contraste | `--color-ink-muted` pasa a #5e5e67, `--color-ink-faint` a #6d6d76 y `--color-ink-slate` a #5f6b7d. Ahora pasan 4.5:1 sobre blanco y sobre `surface-muted`. Antes faint daba 2.56:1 y muted daba 4.39:1 sobre gris. |
| 1.3.1 Info y relaciones | En `ui/data-table`, encabezado y filas quedan dentro de un `role="table"` con nombre (prop `ariaLabel`) y la celda de acciones lleva `role="cell"`. El paginador queda afuera de la tabla. |
| 2.5.3 Nombre con la etiqueta | Los nombres accesibles ahora contienen el texto visible: campana "Notifications 4 unread", tabs "Inbox 8" (`ui/tabs`) y "Need help?". |
| 2.1.1 Teclado | El cuerpo de `ui/document-viewer` es una región con foco (`tabIndex=0`, "Document"), así que se puede bajar con las flechas. |
| 2.4.1 Saltar bloques | Al primer Tab aparece "Skip to main content", que lleva a `<main id="contenido">`. |
| 2.4.2 Título de página | Cada pantalla tiene su título, por ejemplo "Documents · Patient Portal" (`lib/titulo.tsx`). |
| 2.4.11 Foco no tapado | `scroll-padding-top` con la altura de la tira fija. |
| 4.1.2 Nombre, rol, valor | El punto verde de estado del paciente es `role="img"` con su etiqueta. |

`ui/data-table`, `ui/tabs`, `ui/document-viewer`, `ui/filter-menu` y los tokens de `index.css` son copia de red-clone: estos arreglos hay que llevarlos allá. En `filter-menu`, con filtros aplicados, el nombre del botón pasó a "Filter 1 applied to documents": antes, "Filter documents (1 applied)" no empezaba con lo que se ve, y eso falla 2.5.3.

**Cómo le llega al paciente (Julián: "¿el usuario tiene que switchear así o cómo hacen las demás apps?").** Al paciente no le aparece ningún modo para elegir. Se hace como MyChart, GOV.UK o las apps de bancos, y los widgets de "modo accesible" no reemplazan cumplir la norma:

| Qué | Cómo |
| --- | --- |
| AA | Siempre, para todos (arriba). |
| Lo que antes era *Easy read* | Ahora es el diseño y no se apaga. Ni Documents ni los cuestionarios muestran vencimientos ("Due in…"): quedan con los datos y el orden del original (Julián: "no agregues cosas que no estén"). Julián sacó "Before your visit", la lista de lo que hay que hacer antes del turno. El cuestionario se guarda solo (3.3.7). Se firma con la firma dibujada o escrita, sin contraseña (`portal/FirmaFacil.tsx`, 3.3.8; para no tener que arrastrar está la opción de escribirla, 2.5.7). Es el pop up de la app (`ui/dialog`, como el "Login to sign" de red-clone) y no un drawer, por pedido de Julián; sin "Sign with Face ID". Se borró `FirmarDialog`, el "Login to Sign" del original. Cada turno tiene dos íconos con tooltip que abren un menú: "Add to calendar", con Google Calendar (link con fecha, hora, médico y dirección) o Apple Calendar / Outlook (.ics), y "Open in Maps", con Google Maps o Apple Maps. Para que entren en la card angosta, el pie de `TarjetaTurno` ahora hace `flex-wrap`. Las opciones del plan se ven lado a lado (reemplazan las Tabs). Cuando se acepta una, su card lleva la barra verde de estado a la izquierda (`BARRA_TONOS.success`, como los turnos) y, si es la que se está viendo, el borde verde en vez de azul. La franja de datos de abajo suma "Status", con la pill del estado: Presented, Accepted o Discarded (Julián, 2026-12-03). El botón de cada card dice "Accept", igual que el del pie (antes "Choose"). El aviso "You accepted this option." ya no queda fijo arriba: sale como toast abajo a la izquierda al aceptar ("The consent form was sent to your documents.", y si había otras opciones, que se descartaron). Al descartar queda el toast de CON-3192. Julián sacó "Need help?" del topbar. |
| Alto contraste | Se prende solo si el dispositivo tiene "Aumentar contraste": `@media (prefers-contrast: more)` en `index.css`. Pone el texto a 7:1, bordes sólidos, links subrayados y foco negro con halo amarillo. |
| Texto grande | Con el zoom del navegador o el tamaño de texto del teléfono (reflow a 320 px). |
| Display settings | Se sacó (Julián: "sacámelos de la preferencia"). Ya no está el menú del avatar ni el drawer con Text size, Contrast y Language, y con ellos se fueron el texto grande propio, el contraste forzado y el portal en español (`Traductor`, `espanol.ts`, `pp-ajustes`). El avatar vuelve a ser como en el original. |

**Barra de revisión: se sacó (Julián: "era una guía para mí").** Con ella se fueron sus pestañas (Patient view, Device: high contrast, Setting: large text) y la vista del lector de pantalla (`VistaLector`). `ui/drawer` y `ui/document-viewer` vuelven a quedar como en red-clone.

Verificado con axe sobre las 8 pantallas y el login, a 1440 y 375 px: 0 violaciones de WCAG 2.2 A/AA. Antes de sacar Display settings también se probó con alto contraste, texto grande y español. `prefers-contrast: more` del sistema no se puede emular desde el Browser pane: hay que probarlo en un dispositivo con "Aumentar contraste".

## 5. Para validar

- Firma: el original pide volver a loguearse para firmar ("Login to Sign Document"). El rediseño firma con la firma dibujada o escrita, sin contraseña (WCAG 3.3.8). Confirmar con legal que alcanza para la firma electrónica.

- Botones de planes: el original dice "Accept Case / Discard Case" y Jira "Accept / Discard Treatment Plan".
- Si Treatments compara opciones con tabs (CON-3171) o sigue en tarjetas apiladas como el original.
- Si el diagrama de dientes necesita Pediatric (A–T) y superficies.
- Login: el original dice "Welcome! {clínica}!" y Figma "Welcome! to Patient Portal"; quedó el del original.
- Forgot password: el primer paso (pedir el email) no está en Figma; se mantuvo el del original.
- "Please choose a stronger password." sin mostrar las reglas (8+, mayúscula, minúscula, número, especial).
- Triage y Oral History son cuestionarios de ejemplo para el layout de Figma; confirmar los reales.
- Home de Figma: los tabs "Next / Next Appointments" de turnos no se trajeron.
- Qué significa el punto verde junto al especialista en Referral (Figma no lo dice; quedó como "disponible").
- Treatment plans: Figma muestra montos por plan en la lista; quedó la `PlanCard` de la app (Total amount).
- PDFs: el texto de los consentimientos del portal (diagnóstico, hallazgos, riesgos) es genérico; el real lo manda la clínica. La clinical note la firma sólo el provider (como la plantilla), aunque el portal la liste como "Pending Signature" del paciente.
