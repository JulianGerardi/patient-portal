/* El portal en español (portal.md, "WCAG"). Diccionario de los textos que ve el paciente y reglas para los que llevan
   números o fechas; lo aplica `Traductor` (components/layout/Traductor.tsx). Ver design-reference/portal.md, "Research". */

const D: Record<string, string> = {
  'Display settings': 'Pantalla', 'Account menu': 'Menú de la cuenta', 'Text size': 'Tamaño del texto', Default: 'Normal', Large: 'Grande', Contrast: 'Contraste', Done: 'Listo',
  'The standard size.': 'El tamaño de siempre.', 'Bigger text and buttons, more space between lines.': 'Texto y botones más grandes, más aire entre líneas.',
  'Match my device': 'Como mi dispositivo', 'Follows your system setting.': 'Sigue el ajuste del sistema.', 'High contrast': 'Alto contraste',
  'Darker text, solid borders and underlined links.': 'Texto más oscuro, bordes marcados y links subrayados.',
  'You can also zoom in with your browser or your phone\'s text size.': 'También podés agrandar con el zoom del navegador o el tamaño de letra del teléfono.',
  'If your phone or computer has Increase contrast on, the portal uses high contrast on its own.': 'Si tu teléfono o computadora tiene "Aumentar contraste", el portal usa alto contraste solo.',
  'Text size, contrast and language. Changes apply right away and are saved on this device.': 'Tamaño del texto, contraste e idioma. Se aplica al instante y queda guardado en este dispositivo.',
  // Shell, menú y panel del paciente
  'Patient Portal': 'Portal del paciente', 'Patient portal': 'Portal del paciente', Overview: 'Inicio', Documents: 'Documentos',
  Questionnaires: 'Cuestionarios', Questionnaire: 'Cuestionario', 'Treatment plans': 'Tratamientos', Notifications: 'Notificaciones', 'Skip to main content': 'Ir al contenido',
  'Patient information': 'Datos del paciente', General: 'General', Contact: 'Contacto', Gender: 'Género', DOB: 'Fecha de nacimiento',
  Language: 'Idioma', Phone: 'Teléfono', 'Email address': 'Correo electrónico', Address: 'Dirección', Female: 'Femenino', Male: 'Masculino',
  English: 'Inglés', Active: 'Activo', 'Log out': 'Cerrar sesión', 'Collapse patient menu': 'Achicar el menú', 'Expand patient menu': 'Abrir el menú',
  Self: 'Titular', Child: 'Hijo/a', Dependent: 'A cargo',
  // Banner y campana
  'Review and sign': 'Revisar y firmar', 'Document awaiting your signature': 'Documento para firmar', 'New appointment proposed': 'Te propusieron un turno',
  'Treatment plan ready to review': 'Plan de tratamiento para revisar', 'Questionnaire in progress': 'Cuestionario empezado',
  'Questionnaire to complete': 'Cuestionario para completar', 'Referral sent': 'Derivación enviada', 'Appointment confirmed': 'Turno confirmado',
  'Previous notification': 'Anterior', 'Next notification': 'Siguiente', 'Collapse banner': 'Achicar', 'Moved to notifications.': 'Pasó a notificaciones.',
  'Mark all as read': 'Marcar todo como leído', 'Mark as read': 'Marcar como leído', 'Mark as unread': 'Marcar como no leído',
  'View all notifications': 'Ver todas las notificaciones', Inbox: 'Recibidas', Unread: 'Sin leer', Today: 'Hoy', Yesterday: 'Ayer',
  Tomorrow: 'Mañana', 'This week': 'Esta semana', 'Earlier this month': 'Antes este mes', 'All dates': 'Todas las fechas', 'Just now': 'Recién',
  'Front desk': 'Recepción', 'You’re all caught up': 'Estás al día', "You're all caught up.": 'Estás al día.', 'No unread notifications': 'No hay notificaciones sin leer',
  Start: 'Empezar', Continue: 'Seguir', Confirm: 'Confirmar',
  // Overview
  Medication: 'Medicación', 'Past surgery and hospitalization': 'Cirugías e internaciones', 'Medical conditions': 'Enfermedades', Allergies: 'Alergias',
  'View all': 'Ver todo', Appointments: 'Turnos', Referral: 'Derivación', Pending: 'Pendiente', 'In Progress': 'En curso', 'In progress': 'En curso',
  Completed: 'Completo', Proposed: 'Propuesto', Booked: 'Confirmado', Cancelled: 'Cancelado', Fulfilled: 'Atendido', Requested: 'Solicitada',
  Cancel: 'Cancelar', 'Cancel appointment?': '¿Cancelar el turno?', 'Yes, cancel': 'Sí, cancelar', 'Keep appointment': 'Mantener el turno',
  'Pending Signature': 'Para firmar', Signed: 'Firmado', Expired: 'Vencido', Rejected: 'Rechazado', Sign: 'Firmar', Review: 'Revisar', View: 'Ver',
  'No questionnaires pending.': 'No hay cuestionarios pendientes.', 'No scheduled appointments.': 'No hay turnos.', 'No documents pending.': 'No hay documentos pendientes.',
  'No referrals pending.': 'No hay derivaciones.', 'Expiration Date': 'Vence', 'The appointment has been successfully confirmed.': 'El turno quedó confirmado.',
  'Your appointment has been cancelled.': 'El turno quedó cancelado.', 'Add to calendar': 'Agregar al calendario', 'Get directions': 'Cómo llegar',
  'Before your visit': 'Antes de tu turno', 'Confirm your appointment': 'Confirmá tu turno', 'So the clinic keeps your spot': 'Así la clínica te guarda el lugar',
  'Document to sign': 'Documento para firmar', 'Document signed': 'Documento firmado', 'Questionnaire submitted': 'Cuestionario enviado', 'All set': 'Todo listo',
  with: 'con', of: 'de', Step: 'Paso', 'steps completed': 'pasos completados', years: 'años', done: 'listos', 'Research preview': 'Research preview', Dentist: 'Dentista', 'Oral Surgery': 'Cirugía oral',
  // Documentos y visor
  'Search documents': 'Buscar documentos', Name: 'Nombre', From: 'De', Format: 'Formato', Status: 'Estado', Created: 'Creado', Due: 'Vence', Actions: 'Acciones',
  'No documents found': 'No hay documentos', 'Try a different document name.': 'Probá con otro nombre.', 'Back to documents': 'Volver a documentos',
  'View PDF': 'Ver PDF', Reject: 'Rechazar', 'Sign document': 'Firmar documento', 'Read the whole document before signing.': 'Leé todo el documento antes de firmar.',
  'Reject document': 'Rechazar documento', 'Are you sure you want to reject this document?': '¿Seguro que querés rechazar este documento?',
  'Document signed.': 'Documento firmado.', 'Document rejected.': 'Documento rechazado.', 'Login to sign document': 'Ingresá para firmar',
  'For security and legal purposes, please re-enter your credentials to sign this document electronically.': 'Por seguridad, volvé a ingresar tus datos para firmar el documento.',
  Email: 'Correo', Password: 'Contraseña', 'Enter password': 'Contraseña', 'Sign with Face ID': 'Firmar con Face ID', 'Verifying…': 'Verificando…',
  "Uses your phone's Face ID or fingerprint. No password needed.": 'Usa el Face ID o la huella de tu teléfono. Sin contraseña.',
  'or sign by hand': 'o firmá a mano', 'Your signature': 'Tu firma', Draw: 'Dibujar', Type: 'Escribir', Clear: 'Borrar', 'How to sign': 'Cómo firmar',
  'I agree to sign this document electronically, with the same value as my handwritten signature.': 'Acepto firmar este documento en forma electrónica, con el mismo valor que mi firma a mano.',
  'Clinical Note · Comprehensive exam': 'Nota clínica · Examen completo', 'Medical History Update': 'Actualización de historia clínica',
  'Clinical Note · Follow-up': 'Nota clínica · Control', 'Informed Consent · Teeth whitening': 'Consentimiento · Blanqueamiento',
  'Informed Consent · Scaling and root planing': 'Consentimiento · Raspado y alisado radicular', 'HIPAA Acknowledgement': 'Aviso de privacidad (HIPAA)',
  'Financial Policy': 'Política de pagos', 'Consent for treatment of a minor': 'Consentimiento para tratar a un menor',
  // Cuestionarios
  Encounter: 'Para tu turno', 'Patient History': 'Historia del paciente', 'All questionnaires': 'Todos los cuestionarios', Return: 'Volver',
  'Save Step': 'Guardar paso', Submit: 'Enviar', Close: 'Cerrar', 'Step saved': 'Paso guardado', 'Draft saved': 'Borrador guardado', 'Saving…': 'Guardando…',
  'Thanks, it\'s submitted': '¡Gracias, quedó enviado!', 'Back to the list': 'Volver a la lista', 'This question is required.': 'Esta pregunta es obligatoria.',
  'No Questionnaire Selected': 'Elegí un cuestionario', 'Chief Complaint': 'Motivo de consulta', Triage: 'Triage', 'Family History': 'Antecedentes familiares',
  'Oral History': 'Historia bucal', 'Social History': 'Hábitos', Yes: 'Sí', No: 'No', '(optional)': '(opcional)', Reason: 'Motivo', Symptoms: 'Síntomas',
  Urgency: 'Urgencia', Other: 'Otro', 'Range number': 'Escala', 'Yes / No': 'Sí / No', Text: 'Texto', 'Multiple option · one selection': 'Opciones · una',
  'Multiple option · multiple selection': 'Opciones · varias', 'Multiple tooth selection': 'Varios dientes', 'Enter text here...': 'Escribí acá...',
  'Share the key clinical details before the appointment begins.': 'Contanos lo importante antes del turno.',
  'Quick questions so the team can prioritize your visit.': 'Preguntas rápidas para que el equipo priorice tu turno.',
  'Conditions in your close family that can affect your care.': 'Enfermedades de tu familia que pueden influir en tu atención.',
  'Your past dental care and habits at home.': 'Tus tratamientos anteriores y tus hábitos.',
  'Overview of lifestyle factors and habits relevant to oral health.': 'Hábitos que influyen en tu salud bucal.',
  'How strong is the pain right now?': '¿Cuánto te duele ahora?', '0 is no pain, 10 is the worst pain you can imagine.': '0 es nada de dolor y 10, el peor dolor que imagines.',
  'What makes it worse?': '¿Qué lo empeora?', Cold: 'Frío', Heat: 'Calor', Chewing: 'Masticar', Sweets: 'Dulces', 'At night': 'De noche',
  'Is there swelling?': '¿Hay hinchazón?', 'What brings you in today?': '¿Por qué venís?', 'Pain or discomfort': 'Dolor o molestia',
  'Broken or missing tooth': 'Diente roto o faltante', 'Cosmetic concern': 'Estética', 'Routine visit': 'Control de rutina',
  'Where is the problem?': '¿Dónde está el problema?', 'Which teeth are affected?': '¿Qué dientes?', 'Did it start after an injury?': '¿Empezó después de un golpe?',
  'Can you eat and sleep normally?': '¿Podés comer y dormir bien?', 'Do any of these run in your family?': '¿Alguno de estos hay en tu familia?',
  Diabetes: 'Diabetes', Asthma: 'Asma', 'Thyroid disease': 'Tiroides', 'Bleeding disorder': 'Problemas de coagulación', 'None of these': 'Ninguno',
  'Do you use tobacco?': '¿Fumás?', Never: 'Nunca', Former: 'Antes sí', Current: 'Sí', 'How many sugary drinks do you have a day?': '¿Cuántas bebidas azucaradas tomás por día?',
  'Tap one or more teeth on the arches.': 'Tocá uno o más dientes en el dibujo.', 'Tap the teeth involved.': 'Tocá los dientes que molestan.',
  'Nothing to answer for your next visit.': 'Nada para contestar antes de tu turno.', 'Your health history is up to date.': 'Tu historia está al día.',
  'Select a questionnaire from the left panel to complete encounter-specific questions or edit the patient profile forms.': 'Elegí un cuestionario de la lista para completarlo.',
  // Planes
  'Back to treatment plans': 'Volver a los planes', Presented: 'Presentado', Accepted: 'Aceptado', Discarded: 'Descartado', Accept: 'Aceptar', Discard: 'Descartar',
  Option: 'Opción', Recommended: 'Recomendada', Alternative: 'Alternativa', Visits: 'Visitas', 'Total amount': 'Total', 'Your estimated portion': 'Lo que pagás (estimado)',
  'Your portion': 'Lo que pagás', 'View details': 'Ver detalle', 'Viewing below': 'Viéndola abajo', Choose: 'Elegir', 'Presented on': 'Presentado el',
  'Read the whole plan before deciding.': 'Leé todo el plan antes de decidir.', 'Accept this treatment plan?': '¿Aceptar este plan?',
  'Discard this treatment plan?': '¿Descartar este plan?', 'You will no longer be able to choose it.': 'Ya no lo vas a poder elegir.',
  'Declining treatment may affect your oral health. Type your full name to sign.': 'Rechazar el tratamiento puede afectar tu salud bucal. Escribí tu nombre completo para firmar.',
  'Implant restoration': 'Restauración con implante', 'Periodontal maintenance': 'Mantenimiento periodontal', 'Implant and crown on #19': 'Implante y corona en el #19',
  'Three-unit bridge #18–#20': 'Puente de tres piezas #18–#20', 'Scaling and root planing': 'Raspado y alisado radicular', Comprehensive: 'Integral', Focused: 'Puntual',
  'Replaces the missing lower left molar with an implant and a porcelain crown. Most durable option.': 'Reemplaza la muela que falta abajo a la izquierda con un implante y una corona de porcelana. La opción que más dura.',
  'Fills the gap with a fixed bridge anchored on the neighboring teeth. Fewer visits, needs to shape #18 and #20.': 'Cubre el espacio con un puente fijo apoyado en los dientes vecinos. Menos visitas; hay que tallar el #18 y el #20.',
  'Treatment options': 'Opciones de tratamiento',
  // Turnos
  'Implant consultation': 'Consulta de implante', 'Routine cleaning': 'Limpieza de rutina', 'Pediatric check-up': 'Control pediátrico', Whitening: 'Blanqueamiento',
  Mon: 'lun', Tue: 'mar', Wed: 'mié', Thu: 'jue', Fri: 'vie', Sat: 'sáb', Sun: 'dom',
}

const MESES: Record<string, string> = { Jan: 'ene', Feb: 'feb', Mar: 'mar', Apr: 'abr', May: 'may', Jun: 'jun', Jul: 'jul', Aug: 'ago', Sep: 'sep', Oct: 'oct', Nov: 'nov', Dec: 'dic' }
const fechaEs = (s: string) => s
  .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})/g, (_, m, d, a) => `${d} ${MESES[m]} ${a}`)
  .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})\b/g, (_, m, d) => `${d} ${MESES[m]}`)

const REGLAS: [RegExp, (...m: string[]) => string][] = [
  [/^View all (questionnaires|documents)$/, (_, q) => `Ver todo: ${q === 'documents' ? 'documentos' : 'cuestionarios'}`],
  [/^Need help\? (.+)$/, (_, t) => `¿Necesitás ayuda? ${t}`],
  [/^Notifications (\d+) unread$/, (_, n) => `Notificaciones, ${n} sin leer`],
  [/^(\d+) of (\d+) steps completed(.*)$/, (_, a, b, r) => `${a} de ${b} pasos completados${r}`],
  [/^(\d+) of (\d+) done$/, (_, a, b) => `${a} de ${b} listos`],
  [/^(\d+) of (\d+)$/, (_, a, b) => `${a} de ${b}`],
  [/^Due today$/, () => 'Vence hoy'], [/^Due tomorrow$/, () => 'Vence mañana'],
  [/^Due in (\d+) days$/, (_, n) => `Vence en ${n} días`], [/^Overdue · (.+)$/, (_, f) => `Vencido · ${fechaEs(f)}`], [/^Due (.+)$/, (_, f) => `Vence ${fechaEs(f)}`],
  [/^Assigned: (.+)$/, (_, f) => `Asignado: ${fechaEs(f)}`], [/^Expiration Date: (.+)$/, (_, f) => `Vence: ${fechaEs(f)}`],
  [/^In (\d+) days$/, (_, n) => `En ${n} días`], [/^(\d+) years$/, (_, n) => `${n} años`], [/^Questionnaire · (\d+) min$/, (_, n) => `Cuestionario · ${n} min`],
  [/^Show (\d+) more$/, (_, n) => `Ver ${n} más`], [/^(\d+)h ago$/, (_, n) => `hace ${n} h`], [/^(\d+)m ago$/, (_, n) => `hace ${n} min`],
  [/^(\d+) pending notifications?$/, (_, n) => `${n} pendientes`], [/^Showing (\d+) to (\d+) of (\d+) results$/, (_, a, b, c) => `${a} a ${b} de ${c}`],
  [/^vs recommended: (.+)$/, (_, r) => `frente a la recomendada: ${r
    .replace(/(\d+) (fewer|more) visits?/, (_m: string, n: string, m: string) => `${n} ${n === '1' ? 'visita' : 'visitas'} ${m === 'fewer' ? 'menos' : 'más'}`)
    .replace(/ less$| less ·/, (x: string) => x.replace('less', 'menos')).replace(/ more$| more ·/, (x: string) => x.replace('more', 'más')).replace('same cost', 'mismo costo')}`],
  [/^(\d+) · (\d+) procedures$/, (_, v, p) => `${v} · ${p} procedimientos`],
  [/^Review the (\d+) options and choose one\. Accepting one discards the others\.$/, (_, n) => `Revisá las ${n} opciones y elegí una. Al aceptar una se descartan las otras.`],
  [/^You're all set\. See you on (.+)!$/, (_, f) => `Todo listo. ¡Te esperamos el ${fechaEs(f)}!`],
  [/^Presented (.+)$/, (_, f) => `Presentado el ${fechaEs(f)}`],
]

/** El texto en español, o null si no hay traducción. */
export function enEspanol(texto: string): string | null {
  const [, ini, cuerpo, fin] = texto.match(/^(\s*)([\s\S]*?)(\s*)$/)!
  if (!cuerpo) return null
  if (D[cuerpo]) return ini + D[cuerpo] + fin
  /* Pestañas con contador ("Inbox 8"): la palabra traducida y el número igual. */
  const conNumero = cuerpo.match(/^(.+) (\d+)$/)
  if (conNumero && D[conNumero[1]]) return `${ini}${D[conNumero[1]]} ${conNumero[2]}${fin}`
  for (const [re, f] of REGLAS) {
    const m = cuerpo.match(re)
    if (m) return ini + f(...m) + fin
  }
  const fecha = fechaEs(cuerpo)
  return fecha !== cuerpo ? ini + fecha + fin : null
}
