/* Datos de ejemplo del portal. Las reglas salen del portal real: ver design-reference/portal.md. */

export const CLINICA = {
  nombre: 'Red Dental Studio',
  iniciales: 'RD',
  sede: 'Los Angeles',
  direccion: '789 N Sunrise Street, Los Angeles, CA 90012',
  telefono: '(555) 210-4400',
  email: 'hello@reddentalstudio.com',
}

export type Paciente = {
  id: string
  nombre: string
  numero: string
  edad: number
  relacion: 'Self' | 'Child' | 'Dependent'
  genero: string
  nacimiento: string
  idioma: string
  telefono: string
  email: string
  direccion: string
}

/* La cuenta es de Liseth; además es guardiana de su hijo (Select patient). */
export const CUENTA = { nombre: 'Liseth Roman', email: 'liseth.roman@example.com' }

export const PACIENTES: Paciente[] = [
  {
    id: 'liseth', nombre: 'Liseth Roman', numero: 'P87350035', edad: 33, relacion: 'Self', genero: 'Female',
    nacimiento: '08/15/1993', idioma: 'English', telefono: '(555) 234-2342', email: 'liseth.roman@example.com',
    direccion: '1420 Ocean Ave, Santa Monica, CA 90401',
  },
  {
    id: 'mateo', nombre: 'Mateo Roman', numero: 'P87350112', edad: 9, relacion: 'Child', genero: 'Male',
    nacimiento: '03/02/2017', idioma: 'English', telefono: '(555) 234-2342', email: 'liseth.roman@example.com',
    direccion: '1420 Ocean Ave, Santa Monica, CA 90401',
  },
]

// Estados de Jira (CON-3242, CON-3293, CON-3244): proposed → booked o cancelled. Waitlist no se muestra (CON-3491).
export type EstadoTurno = 'Proposed' | 'Booked' | 'Cancelled' | 'Fulfilled' | 'Waitlist'

export type Turno = {
  id: string
  paciente: string
  motivo: string
  fecha: string
  hora: string
  profesional: string
  lugar: string
  estado: EstadoTurno
}

export const TURNOS: Turno[] = [
  { id: 't1', paciente: 'liseth', motivo: 'Implant consultation', fecha: '2026-12-09', hora: '10:00 - 11:00 AM', profesional: 'Dr. Elena Martinez', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Proposed' },
  { id: 't2', paciente: 'liseth', motivo: 'Routine cleaning', fecha: '2027-01-14', hora: '9:30 - 10:15 AM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Booked' },
  { id: 't3', paciente: 'liseth', motivo: 'Comprehensive exam', fecha: '2026-11-12', hora: '11:54 AM - 12:30 PM', profesional: 'Dr. Elena Martinez', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Fulfilled' },
  { id: 't4', paciente: 'liseth', motivo: 'Follow-up', fecha: '2026-10-02', hora: '3:00 - 3:30 PM', profesional: 'Dr. Salgado', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Cancelled' },
  { id: 't6', paciente: 'liseth', motivo: 'Whitening', fecha: '2026-12-21', hora: '2:00 - 3:00 PM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Waitlist' },
  { id: 't7', paciente: 'liseth', motivo: 'Crown preparation #19', fecha: '2027-01-28', hora: '8:30 - 10:00 AM', profesional: 'Dr. Elena Martinez', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Booked' },
  { id: 't8', paciente: 'liseth', motivo: 'Implant placement', fecha: '2027-02-11', hora: '1:00 - 2:30 PM', profesional: 'Dr. Paul Navarro', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Proposed' },
  { id: 't9', paciente: 'liseth', motivo: 'Periodontal maintenance', fecha: '2027-03-03', hora: '10:30 - 11:15 AM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Booked' },
  { id: 't10', paciente: 'liseth', motivo: 'Post-op check', fecha: '2027-03-25', hora: '4:00 - 4:20 PM', profesional: 'Dr. Paul Navarro', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Booked' },
  { id: 't5', paciente: 'mateo', motivo: 'Pediatric check-up', fecha: '2026-12-18', hora: '4:00 - 4:30 PM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Proposed' },
]

export type EstadoDocumento = 'Pending' | 'Signed' | 'Rejected' | 'Expired'

export type Documento = {
  id: string
  paciente: string
  nombre: string
  tipo: 'Clinical note' | 'Consent' | 'Treatment plan' | 'Form'
  creado: string
  estado: EstadoDocumento
  profesional: string
  firmado?: string
}

export const DOCUMENTOS: Documento[] = [
  { id: 'd1', paciente: 'liseth', nombre: 'Clinical Note · Comprehensive exam', tipo: 'Clinical note', creado: '2026-11-14', estado: 'Pending', profesional: 'Dr. Elena Martinez' },
  { id: 'd2', paciente: 'liseth', nombre: 'Medical History Update', tipo: 'Form', creado: '2026-11-19', estado: 'Pending', profesional: 'Front desk' },
  { id: 'd7', paciente: 'liseth', nombre: 'Periodontal Consent', tipo: 'Consent', creado: '2026-08-10', estado: 'Signed', profesional: 'Dr. Emily Chen', firmado: '2026-08-11' },
  { id: 'd3', paciente: 'liseth', nombre: 'HIPAA Acknowledgement', tipo: 'Form', creado: '2026-08-03', estado: 'Signed', profesional: 'Front desk', firmado: '2026-08-03' },
  { id: 'd4', paciente: 'liseth', nombre: 'Financial Policy', tipo: 'Form', creado: '2026-08-03', estado: 'Signed', profesional: 'Front desk', firmado: '2026-08-04' },
  { id: 'd8', paciente: 'liseth', nombre: 'Informed Consent · Teeth whitening', tipo: 'Consent', creado: '2026-09-01', estado: 'Expired', profesional: 'Dr. Emily Chen' },
  { id: 'd5', paciente: 'liseth', nombre: 'Clinical Note · Follow-up', tipo: 'Clinical note', creado: '2026-10-02', estado: 'Rejected', profesional: 'Dr. Salgado' },
  { id: 'd6', paciente: 'mateo', nombre: 'Consent for treatment of a minor', tipo: 'Consent', creado: '2026-11-28', estado: 'Pending', profesional: 'Front desk' },
]

export type TipoPregunta = 'yesno' | 'single' | 'multiple' | 'number' | 'text' | 'teeth'

export type Pregunta = {
  id: string
  texto: string
  tipo: TipoPregunta
  opciones?: string[]
  requerida?: boolean
  min?: number
  max?: number
  ayuda?: string
}

export type Cuestionario = {
  id: string
  paciente: string
  grupo: 'Encounter' | 'Patient History'
  nombre: string
  descripcion: string
  /** Minutos estimados para completarlo (Figma: "Estimated time: 3 min"). */
  minutos: number
  vence?: string
  pasos: { nombre: string; preguntas: Pregunta[] }[]
}

export const CUESTIONARIOS: Cuestionario[] = [
  {
    id: 'q1', paciente: 'liseth', grupo: 'Encounter', nombre: 'Chief Complaint', minutos: 3, vence: '2026-12-09',
    descripcion: 'Share the key clinical details before the appointment begins.',
    pasos: [
      {
        nombre: 'Reason',
        preguntas: [
          { id: 'cc1', texto: 'What brings you in today?', tipo: 'single', requerida: true, opciones: ['Pain or discomfort', 'Broken or missing tooth', 'Cosmetic concern', 'Routine visit', 'Other'] },
          { id: 'cc2', texto: 'Which teeth are affected?', tipo: 'teeth', ayuda: 'Tap every tooth that hurts or worries you. Skip it if you are not sure.' },
        ],
      },
      {
        nombre: 'Symptoms',
        preguntas: [
          { id: 'cc3', texto: 'How strong is the pain right now?', tipo: 'number', min: 0, max: 10, requerida: true, ayuda: '0 is no pain, 10 is the worst pain you can imagine.' },
          { id: 'cc4', texto: 'What makes it worse?', tipo: 'multiple', opciones: ['Cold', 'Heat', 'Chewing', 'Sweets', 'At night'] },
          { id: 'cc5', texto: 'Is there swelling?', tipo: 'yesno', requerida: true },
        ],
      },
      {
        nombre: 'Notes',
        preguntas: [{ id: 'cc6', texto: 'Anything else your dentist should know?', tipo: 'text' }],
      },
    ],
  },
  {
    id: 'q4', paciente: 'liseth', grupo: 'Encounter', nombre: 'Triage', minutos: 3, vence: '2026-12-09',
    descripcion: 'Quick questions so the team can prioritize your visit.',
    pasos: [
      {
        nombre: 'Tooth and Location',
        preguntas: [
          { id: 'tr1', texto: 'Where is the problem?', tipo: 'teeth', ayuda: 'Tap the teeth involved.' },
          { id: 'tr2', texto: 'Did it start after an injury?', tipo: 'yesno', requerida: true },
        ],
      },
      {
        nombre: 'Urgency',
        preguntas: [{ id: 'tr3', texto: 'Can you eat and sleep normally?', tipo: 'yesno', requerida: true }],
      },
    ],
  },
  {
    id: 'q2', paciente: 'liseth', grupo: 'Patient History', nombre: 'Family History', minutos: 5,
    descripcion: 'Conditions in your close family that can affect your care.',
    pasos: [
      {
        nombre: 'Heart',
        preguntas: [
          { id: 'mc1', texto: 'Has anyone in your family had a heart condition?', tipo: 'yesno', requerida: true },
          { id: 'mc2', texto: 'Does anyone in your family have high blood pressure?', tipo: 'yesno', requerida: true },
          { id: 'mc4', texto: 'Has anyone in your family had a stroke?', tipo: 'yesno', requerida: true },
          { id: 'mc5', texto: 'Who had the heart or blood pressure condition?', tipo: 'multiple', opciones: ['Mother', 'Father', 'Brother or sister', 'Grandparent', 'Nobody'] },
        ],
      },
      {
        nombre: 'Other conditions',
        preguntas: [
          { id: 'mc3', texto: 'Do any of these run in your family?', tipo: 'multiple', opciones: ['Diabetes', 'Asthma', 'Thyroid disease', 'Bleeding disorder', 'None of these'] },
          { id: 'mc6', texto: 'Has anyone in your family had cancer?', tipo: 'yesno', requerida: true },
          { id: 'mc7', texto: 'Does anyone in your family have a reaction to anesthesia?', tipo: 'single', requerida: true, opciones: ['Yes', 'No', 'I don\'t know'] },
        ],
      },
      {
        nombre: 'Dental',
        preguntas: [
          { id: 'mc8', texto: 'Has anyone in your family lost teeth to gum disease?', tipo: 'yesno', requerida: true },
          { id: 'mc9', texto: 'Did your parents need braces or jaw surgery?', tipo: 'single', opciones: ['Braces', 'Jaw surgery', 'Both', 'Neither', 'I don\'t know'] },
          { id: 'mc10', texto: 'Anything else about your family\'s health your dentist should know?', tipo: 'text' },
        ],
      },
    ],
  },
  {
    id: 'q5', paciente: 'liseth', grupo: 'Patient History', nombre: 'Oral History', minutos: 2,
    descripcion: 'Your past dental care and habits at home.',
    pasos: [
      {
        nombre: 'Past care',
        preguntas: [
          { id: 'oh1', texto: 'When was your last dental visit?', tipo: 'single', requerida: true, opciones: ['Less than 6 months', '6 to 12 months', 'More than a year', 'I don\'t remember'] },
          { id: 'oh2', texto: 'Have you had any of these treatments?', tipo: 'multiple', opciones: ['Braces', 'Root canal', 'Implants', 'Gum surgery', 'None of these'] },
        ],
      },
      {
        nombre: 'Home care',
        preguntas: [{ id: 'oh3', texto: 'How many times a day do you brush?', tipo: 'number', min: 0, max: 5, requerida: true }],
      },
    ],
  },
  {
    id: 'q3', paciente: 'liseth', grupo: 'Patient History', nombre: 'Social History', minutos: 2,
    descripcion: 'Overview of lifestyle factors and habits relevant to oral health.',
    pasos: [
      {
        nombre: 'Habits',
        preguntas: [
          { id: 'sh1', texto: 'Do you use tobacco?', tipo: 'single', requerida: true, opciones: ['Never', 'Former', 'Current'] },
          { id: 'sh2', texto: 'How many sugary drinks do you have a day?', tipo: 'number', min: 0, max: 10 },
        ],
      },
    ],
  },
]

export type Procedimiento = { cdt: string; nombre: string; diente: string; fase: number; monto: number; seguro: number }

export type EstadoCaso = 'Pending' | 'Accepted' | 'Discarded'

export type Caso = {
  id: string
  nombre: string
  tipo: 'Recommended' | 'Alternative'
  categoria: string
  estado: EstadoCaso
  resumen: string
  procedimientos: Procedimiento[]
  visitas: number
}

export type Plan = {
  id: string
  paciente: string
  nombre: string
  profesional: string
  presentado: string
  tipo: string
  /** Procedimientos ya hechos del caso aceptado y vencimiento del plan (Figma: "3 of 5 completed", "Exp: May 2025"). */
  hechos: number
  vence: string
  casos: Caso[]
}

export const PLANES: Plan[] = [
  {
    id: 'p1', paciente: 'liseth', nombre: 'Implant restoration', profesional: 'Dr. Elena Martinez', presentado: '2026-11-19', tipo: 'Comprehensive', hechos: 0, vence: '2027-05-19',
    casos: [
      {
        id: 'c1', nombre: 'Implant and crown on #19', tipo: 'Recommended', categoria: 'Restorative', estado: 'Pending', visitas: 3,
        resumen: 'Replaces the missing lower left molar with an implant and a porcelain crown. Most durable option.',
        procedimientos: [
          { cdt: 'D6010', nombre: 'Surgical placement of implant body', diente: '19', fase: 1, monto: 2200, seguro: 1100 },
          { cdt: 'D6057', nombre: 'Custom fabricated abutment', diente: '19', fase: 2, monto: 850, seguro: 425 },
          { cdt: 'D6065', nombre: 'Implant supported porcelain crown', diente: '19', fase: 2, monto: 1450, seguro: 725 },
        ],
      },
      {
        id: 'c2', nombre: 'Three-unit bridge #18–#20', tipo: 'Alternative', categoria: 'Prosthodontic', estado: 'Pending', visitas: 2,
        resumen: 'Fills the gap with a fixed bridge anchored on the neighboring teeth. Fewer visits, needs to shape #18 and #20.',
        procedimientos: [
          { cdt: 'D6240', nombre: 'Pontic, porcelain fused to metal', diente: '19', fase: 1, monto: 1100, seguro: 550 },
          { cdt: 'D6750', nombre: 'Retainer crown, porcelain fused to metal', diente: '18, 20', fase: 1, monto: 2200, seguro: 1100 },
        ],
      },
    ],
  },
  {
    id: 'p2', paciente: 'liseth', nombre: 'Periodontal maintenance', profesional: 'Dr. Emily Chen', presentado: '2026-08-10', tipo: 'Focused', hechos: 1, vence: '2027-02-10',
    casos: [
      {
        id: 'c3', nombre: 'Scaling and root planing', tipo: 'Recommended', categoria: 'Periodontal', estado: 'Accepted', visitas: 2,
        resumen: 'Deep cleaning of the upper right and lower right quadrants.',
        procedimientos: [
          { cdt: 'D4341', nombre: 'Periodontal scaling and root planing, 4+ teeth', diente: 'UR', fase: 1, monto: 260, seguro: 208 },
          { cdt: 'D4341', nombre: 'Periodontal scaling and root planing, 4+ teeth', diente: 'LR', fase: 1, monto: 260, seguro: 208 },
        ],
      },
    ],
  },
]

/* Figma: "John Doe - Oral Surgery", quién deriva abajo, pill Requested y "Expiration Date". */
export type Derivacion = { id: string; paciente: string; especialista: string; especialidad: string; deriva: string; fecha: string; vence: string; estado: 'Requested' | 'Scheduled' }

export const DERIVACIONES: Derivacion[] = [
  { id: 'r1', paciente: 'liseth', especialista: 'Dr. Paul Navarro', especialidad: 'Oral Surgery', deriva: 'Dr. Elena Martinez', fecha: '2026-11-20', vence: '2027-03-12', estado: 'Requested' },
  { id: 'r2', paciente: 'liseth', especialista: 'Dr. Laura Kim', especialidad: 'Periodontics', deriva: 'Dr. Emily Chen', fecha: '2026-10-05', vence: '2027-04-05', estado: 'Scheduled' },
  { id: 'r3', paciente: 'liseth', especialista: 'Dr. Marco Ruiz', especialidad: 'Endodontics', deriva: 'Dr. Elena Martinez', fecha: '2026-11-28', vence: '2027-05-28', estado: 'Requested' },
  { id: 'r4', paciente: 'liseth', especialista: 'Dr. Sofia Patel', especialidad: 'Orthodontics', deriva: 'Dr. Salgado', fecha: '2026-09-14', vence: '2027-03-14', estado: 'Scheduled' },
]

export const moneda = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const MESES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "2026-12-09" → "Dec 9, 2026". */
export const fecha = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number)
  return `${MESES[m - 1]} ${d}, ${a}`
}
/** El día de la semana corto: "Wed". */
export const diaSemana = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })
export const HOY = '2026-12-02'
