# patient-portal · Portal del paciente

Rediseño del portal del paciente de Confidentally (https://clinicapruebasqa12.test.confidentally.com/portal/).
Misma base que `red-clone`: React 19 + Vite + TypeScript + Tailwind v4 + shadcn/ui (Radix), datos mock en `src/data/`
(sin backend). Lo pide y aprueba Julián.

- **Respondé siempre en castellano.** Los textos de la app van en inglés.
- **Carpeta: `~/Desktop/Claude/patient-portal`.** Proyecto hermano de `~/Desktop/Claude/red-clone`.
- **El portal original es SÓLO LECTURA.** Se entra a mirar cómo funcionan los flujos; prohibido crear, borrar,
  firmar, rechazar, aceptar, confirmar, cancelar o enviar nada ahí.
- Flujos, reglas y anomalías del original + decisiones del rediseño: `design-reference/portal.md`.

## Comandos

```bash
npm run dev        # :5191 (Browser pane: preview_start "patient-portal")
npx tsc -b         # tipos
npm run build      # dist/
VITE_HASH_ROUTER=1 npx vite build --config vite.config.single.ts   # dist-single/ (app.js + style.css) para el Artifact
```

Publicado en https://juliangerardi.github.io/patient-portal/ (repo `JulianGerardi/patient-portal`): cada push a `main`
lo despliega `.github/workflows/deploy-pages.yml` en la rama `gh-pages`, como red-clone.

En el mock entra el email de `CUENTA` con cualquier contraseña (otro email muestra "Incorrect email or password."). La sesión vive en `sessionStorage` (sobrevive al reload); los datos se
resetean al recargar.

## De dónde sale el diseño

- `src/components/ui/`, `src/lib/estilos.ts`, `src/lib/movimiento.tsx`, `src/index.css` son **copia de red-clone
  (origin/main)**. Si cambian allá, se traen de allá; no divergir acá sin motivo.
- `components/patients/ledger/LedgerRowDetail.tsx` es un stub (sólo `BotonExpandirTodo`) para que `ui/data-table` no
  arrastre todo el Ledger; `ClinicalPopover` tiene los handlers opcionales (historia clínica de sólo lectura).
- Las piezas propias del portal están en `src/components/portal/` (`piezas.tsx`: Card, SectionHeader, tonos de documentos).
- Mismas reglas que red-clone: todo pop up es `ui/drawer` (con pasos si tiene varias partes); sólo las
  confirmaciones sí/no son `ConfirmDialog`; borrar deja Undo en el toast; contadores con `Globo`; código corto,
  comentarios de una línea apuntando a `design-reference/portal.md`.

## Mapa

| Ruta | Archivo |
| --- | --- |
| `/login`, `/forgot-password`, `/sign-up`, `/select-patient` | `pages/auth/Login.tsx`, `pages/auth/flujos.tsx` (ilustración: `components/auth/Atencion.tsx`, avisos que entran al perfil del paciente) |
| `/appointment-link-expired` | `pages/LinkExpired.tsx` |
| `/` Overview | `pages/Overview.tsx` |
| `/documents`, `/documents/:id` (en escritorio lista y documento en una página: `components/portal/MaestroDetalle.tsx`) | `pages/Documents.tsx`, `pages/DocumentDetail.tsx` (firma: `components/portal/FirmaFacil.tsx`; hojas: `components/portal/hojas.ts` con las plantillas de `src/pdfs`, copia de red-clone) |
| `/more`, `/more/patient`, `/more/history/:categoria` (pestaña Patient: menú My account con la historia clínica / Your clinic / Log out; Patient information; una pantalla por categoría; en escritorio menú y contenido en una página) | `pages/Paciente.tsx` (elige la vista), `pages/More.tsx`, `pages/PatientInfo.tsx`, `pages/MedicalHistory.tsx`; saludo y tarjeta del paciente del Home en `components/portal/paciente.tsx` |
| `/appointments` (Upcoming / Past, desde "See all" del Home) | `pages/Appointments.tsx` |
| `/notifications` | `pages/Notifications.tsx` (copia de red-clone), datos en `data/notificaciones.ts` |
| `/questionnaires?q=` (en escritorio lista y cuestionario lado a lado, todas las preguntas juntas) | `pages/Questionnaires.tsx` |
| `/treatments`, `/treatments/:id` (en escritorio lista y plan en una página, como Documents) | `pages/Treatments.tsx` |
| Shell (topbar azul con las 5 pestañas en escritorio; en el celular barra de abajo con Patient al medio en un círculo; desde "Igualar (3)" escritorio sigue la lógica del celular) | `components/layout/PortalShell.tsx` (`NotificationBanner.tsx` queda sin uso, copia de red-clone) |
| Accesibilidad (WCAG 2.2) | Panel *Accessibility* (botón junto a la campana y en el login): `components/accesibilidad/PanelAccesibilidad.tsx`, `lib/accesibilidad.ts`, misma pieza que red-clone. Alto contraste con la clase `.contraste` (sigue al dispositivo si no se eligió), títulos en `lib/titulo.tsx`. Ver portal.md §4f y §4g |
| Estado (sesión, turnos, documentos, planes, cuestionarios) | `data/store.tsx`, mock en `data/portal.ts` |
