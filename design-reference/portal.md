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
| Login | La imagen del original (dentista · paciente · asistente) animada: el pulso azul sube por las líneas hasta el dentista, que se ilumina (`components/auth/Atencion.tsx`). Textos del original. |
| Header | Campana ("Review and sign", documentos pendientes), Log out y el usuario, como el original. |
| Menú | Overview, Documents, Questionnaires, Treatment plans; sin contadores; activo y hover se deslizan como `PatientSidePanel`. |
| General / Contact | `InfoBlock` de `PatientSidePanel` sin lápiz; el panel baja hasta el final del contenido (`lg:self-stretch`). |
| Overview | Historia clínica (`ClinicalPopover` + `ClinicalItemModal` de red-clone), Questionnaires, y Appointments (`TarjetaTurno`) · Documents · Referrals. |
| Documents | Búsqueda + tabla; sin pestañas. Visor: View PDF, Reject, Sign Document. Firma: Draw + vista previa + "Adopt Signature". |
| Treatment plans | Columnas y totales del original (CDT, Tooth/Area, Phase, Amount, Pri Ins, Patient · Case total, Insurance payment, Guarantor portion). |

Se sacaron: página Appointments, menú del avatar, "To do" de la campana, Upcoming, "Treatment plans to review",
Insurance, pestañas de Documents, "Before you decide", bajadas de las páginas y el checkbox de la firma.

## 5. Para validar

- Botones de planes: el original dice "Accept Case / Discard Case" y Jira "Accept / Discard Treatment Plan".
- Si Treatments compara opciones con tabs (CON-3171) o sigue en tarjetas apiladas como el original.
- Si el diagrama de dientes necesita Pediatric (A–T) y superficies.
