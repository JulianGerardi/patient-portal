# Referencia: app de OSDE en el celular (2026-12-11)

Julián mandó una grabación de la app de OSDE (36 s: Inicio, Cartilla, Trámites, Más, Datos de contacto, Mis turnos,
Facturación, Credencial) para ver qué se puede replicar y adecuar en el portal. Se toman **patrones**, no la marca:
ni el azul de OSDE ni sus contenidos.

## Qué hace bien

| # | Patrón | Cómo lo hace |
| --- | --- | --- |
| 1 | Inicio que te recibe | Banda de color con "¡Hola, Julian!" y la campana; la tarjeta del afiliado (nombre, número, "Ver detalle") se monta sobre el borde de la banda. |
| 2 | Accesos rápidos | Grilla de 3 × 2 tarjetas cuadradas, ícono arriba y texto abajo; la última es "Más acciones". |
| 3 | Secciones que traen su acción | "Próximos turnos" vacío dice cuántos turnos hay disponibles y lleva un botón "Buscar en la cartilla" adentro de la misma card. |
| 4 | Barra de abajo de 5 | Inicio, Cartilla, **Credencial** (botón redondo elevado en el centro, lo que más se usa), Trámites, Más. La activa va en negrita con un punto abajo. |
| 5 | "Más" como menú agrupado | Secciones con título (Mi cuenta, Urgencias, Otras opciones), filas ícono + texto + chevron, etiqueta "Nuevo", al pie "Cerrar sesión" y la versión. |
| 6 | Pantallas de tarea a pantalla completa | "Mis turnos" se abre con título centrado y X, pestañas Próximos / Históricos y el botón principal fijo abajo ("Pedí turno ahora"). |
| 7 | Resumen antes de la lista | Facturación arranca con "Talones disponibles: No tenés pagos pendientes" y después los accesos en cards con el ícono en un cuadrito. |
| 8 | Títulos grandes | Cada pestaña tiene el título grande en la banda; las de detalle, flecha atrás + título. |
| 9 | Carga con esqueletos | Mientras carga se ven bloques grises con la forma del contenido, con brillo; los cambios de pestaña son instantáneos, sin transiciones de página. |
| 10 | Datos personales | Etiqueta chica arriba y valor abajo, en dos columnas; cada dato con "Editar" al lado. |

## Qué se adecua al portal (sólo celular, < 768 px)

| Letra | Propuesta | Toma de | Nuevo respecto al original |
| --- | --- | --- | --- |
| H | **Inicio con saludo y tarjeta del paciente.** "Hi, Liseth!" + campana en una banda con el color de la clínica; debajo, la tarjeta con nombre, número de paciente (P87350035), clínica y "View details" (abre Patient information). Si tiene pacientes a cargo, "Switch" en la tarjeta (Mateo). | 1, 8 | No: los datos ya están (topbar + drawer). Cambia dónde se ven. |
| I | **Pestaña "More" (5.ª de la barra) en lugar del avatar.** Menú agrupado: *My account* (Patient information, Switch patient, Notifications), *Your clinic* (Call, Directions, Email), al pie Log out + versión. | 4, 5 | Llamar / cómo llegar / mail usan los datos de la clínica que ya están en los PDF; el resto existe. |
| J | **Activo con punto**: la pestaña activa en negrita y un punto abajo, en vez de la píldora de fondo. | 4 | No. |
| K | **Appointments a pantalla completa** desde Home ("See all"): pestañas *Upcoming* / *Past* (el mock tiene turnos cancelados y cumplidos), cada uno con Confirm / Cancel como hoy. Sin "pedir turno": el original no lo tiene. | 6 | No (los turnos pasados ya están en los datos). |
| L | **Resumen arriba** en Documents, Questionnaires y Plans: una card con "2 documents to sign" o "Nothing to sign", antes de la lista. | 7 | No. |
| M | **Secciones vacías con su acción**: cuando Appointments o Documents están vacíos, el texto + un botón a la sección que corresponde (p. ej. "No upcoming visits" + "Call the clinic"). | 3 | Sólo si se hace I (llamar). |
| N | **Accesos rápidos** (grilla 3 × 2) debajo de la tarjeta: Sign (con contador), Questionnaires, Plans, Appointments, Call the clinic, More. | 2 | Repite la barra de abajo; ver nota. |

**No se toma:** la credencial con token y QR (el portal no tiene un carnet que mostrar), el banner de beneficios (el
portal no publicita), "Editar" en los datos del paciente (en el original no se editan) ni los esqueletos de carga (el mock
no tarda; se suman cuando haya backend, con el `Skeleton` de red-clone).

**Nota sobre N:** OSDE repite en la grilla destinos que ya están en la barra (Credencial, Cartilla). En el portal,
"Needs your attention" ya cumple ese papel con contadores; la grilla sumaría poco y empujaría los pendientes hacia abajo.
Recomendación: no hacerla, o hacerla sólo con lo que no está en la barra (llamar, cómo llegar).

## Orden sugerido

1. H + I + J (cómo se entra y cómo se navega). **Hecho 2026-12-11** (portal.md, "Celular (5)").
2. K + L (turnos y resúmenes). **Hecho 2026-12-11** (portal.md, "Celular (6)").
3. M (y N sólo si Julián la quiere). M **hecho 2026-12-11** (portal.md, "Celular (7)"), sólo en turnos.
