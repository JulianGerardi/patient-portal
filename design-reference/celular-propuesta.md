# Portal en el celular: propuesta (2026-12-11)

Julián: "pensemos mejor la experiencia desde el celu, el usuario lo va a manejar por acá; más intuitivo e interactivo".
Recorrido hecho a 375 × 812 con el mock (Liseth Roman). Nada de esto suma funciones nuevas: reordena lo que ya está.
El escritorio no cambia.

## Lo que se ve hoy

| # | Problema | Dato |
| --- | --- | --- |
| 1 | La primera pantalla no tiene ninguna acción | Header, banner, card del paciente con los 4 botones y la historia clínica ocupan los 812 px. |
| 2 | Lo pendiente está desparramado | Overview mide 2.929 px (3,6 pantallas). Confirmar el turno, firmar 2 documentos y 5 cuestionarios están en paneles distintos; el plan por decidir ni aparece. |
| 3 | El menú se pierde al bajar | Los 4 botones viven dentro de la card del paciente, arriba. Para cambiar de sección hay que volver al principio. |
| 4 | La card del paciente se repite en cada pantalla | ~380 px antes del contenido en Documents, Questionnaires y Treatment plans. |
| 5 | Scroll dentro del scroll | Appointments, Documents y Referral scrollean adentro (26rem): con el dedo se queda trabado y las filas salen cortadas. |
| 6 | Dos sistemas de avisos | Banner "1 of 10" con flechas chicas + campana "4 unread". |
| 7 | Log out pegado a la campana | Íconos de 24 px a 8 px de distancia: se sale sin querer. |
| 8 | Firmar en un modal chico | Pad de ~150 px de alto en un diálogo centrado. |
| 9 | Tres "Accept" a la vez en un plan | Uno por opción + el de la barra de abajo. |

## Propuesta

**A. Barra de abajo (pulgar).** Home · Documents · Questionnaires · Plans, con un número en cada una con lo pendiente.
Es el patrón de NN/g para 3–5 secciones: a la vista, no escondido. Header fijo y finito: marca y campana. El avatar abre
una hoja con "Patient information" y Log out (lejos de la campana). La card del paciente se va en el celular.

**B. Home = "To do".** Arriba de todo, "Needs your attention · 4", por urgencia, cada uno con su botón:
confirmar el turno del 9/12 (Confirm / Cancel ahí mismo), firmar 2 documentos, decidir el plan de implante, terminar
3 cuestionarios. Es lo que hizo MyChart en su rediseño: lista de tareas personalizada en el inicio. Debajo, "Next
appointment" (calendario, cómo llegar) y lo demás (historia clínica, derivaciones) cerrado. El banner se va en el
celular porque la lista lo reemplaza.

**C. Sin scroll interno en el celular.** Cada panel muestra 3 y "See all (7)" lleva a su pestaña.

**D. Hojas desde abajo (drawer) para las acciones.** Firmar (pad a todo el ancho y más alto, "Type" a un toque),
confirmar o cancelar turno y filtros. Se cierran deslizando para abajo.

**E. Que se sienta que avanza.** Al firmar o confirmar, la tarea sale de la lista con una animación, baja el número
de la pestaña y aparece el aviso abajo. Con todo hecho: "You're all set" y el próximo turno.

**F. Plan de tratamiento.** Las opciones se eligen tocando la card; un solo "Accept" abajo que dice cuál y cuánto
("Accept implant and crown · $2,250").

**G. Cuestionario.** Barra fija abajo con "5 of 8 answered" y Submit; al elegir una opción única baja solo a la
siguiente pregunta.

## Orden sugerido

1. A + B + C (lo que más cambia el uso diario). **Hecho 2026-12-11** (portal.md, "Celular (2)").
2. D + F. **Hecho 2026-12-11** (portal.md, "Celular (3)").
3. E + G. **Hecho 2026-12-11** (portal.md, "Celular (4)").

Fuentes: Epic, rediseño de MyChart (https://www.epic.com/epic/post/idea-reality-new-patient-designed-mychart-experience),
NN/g sobre navegación móvil (https://www.nngroup.com/articles/mobile-navigation-patterns/,
https://www.nngroup.com/articles/hamburger-menus/), DocuSign sobre firma en el celular
(https://www.docusign.com/blog/mobile-signing-experience-customers).
