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

## 3. Decisiones del rediseño

| Tema | Original | Rediseño | Por qué |
| --- | --- | --- | --- |
| Login | Formulario solo | Login nuevo de red-clone, contado para el paciente (slides con turnos y documentos reales) | Mismo lenguaje que la app de la clínica |
| Alta | 3 pantallas sueltas | Una pantalla con `StepIndicator` (Patient number → Verify email → Password) y checklist de contraseña en vivo | El paciente ve cuánto falta y por qué la contraseña no pasa |
| Campana | Muerta | Menú "To do" con todo lo pendiente (firmar, confirmar, completar, decidir), cada ítem lleva a su página | Es lo primero que el paciente necesita saber |
| Avatar | Sin menú | Cambiar de paciente, llamar a la clínica, Log out | Faltaba salida y el cambio de paciente |
| Turnos | 404 | Página `/appointments` (Upcoming / Past), Confirm y Cancel con `ConfirmDialog` | El link existía; ahora lleva a algo |
| Perfil | 404 | Panel lateral de sólo lectura + "Call us to update" | El paciente no edita datos demográficos en el original |
| Historia clínica | Acordeones que se pisan | Cards con popover + `ItemDrawer` para agregar/editar; borrar con Undo en el toast | Regla de red-clone: pop ups = drawer; Undo en vez de confirmar |
| Documentos | Tabla + visor | Tabs All / To sign / Signed / Rejected, pendientes arriba; visor a pantalla completa con barra fija Reject / Sign | Lo que hay que firmar no se pierde |
| Firma | "Adopt Signature" | Drawer con Type / Draw, vista previa y checkbox de aceptación; "Adopt and sign" | Una sola acción, consentimiento explícito |
| Cuestionarios | Lista + workflow | Lista agrupada ("Before your visit" / "Health history") + formulario con pasos, validación de obligatorios y "Each step is saved" | Mismo modelo, más claro |
| Planes | Accept / Discard Case | Opciones comparables con "Est. your part", Accept / Discard con mensajes específicos y aviso de que aceptar descarta las otras | Decidir con el costo a la vista |

## 4. Para validar

- Que aceptar un caso descarte los demás (hoy es inferido).
- Si el paciente puede o no editar sus datos de contacto desde el portal.
- Si el diagrama de dientes necesita Pediatric (A–T) y superficies en el rediseño (hoy sólo permanente 1–32).
- Si "Cancel appointment" debe pedir motivo.
