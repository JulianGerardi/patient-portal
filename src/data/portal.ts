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

export type Categoria = 'Medication' | 'Medical conditions' | 'Allergies' | 'Past surgery and hospitalization'
export const CATEGORIAS: Categoria[] = ['Medication', 'Medical conditions', 'Allergies', 'Past surgery and hospitalization']

export type ItemClinico = { id: string; nombre: string; detalle: string; desde: string }

export const HISTORIA: Record<string, Record<Categoria, ItemClinico[]>> = {
  liseth: {
    Medication: [{ id: 'm1', nombre: 'Ibuprofen 400 mg', detalle: 'As needed · up to 3 times a day', desde: '01/2026' }],
    'Medical conditions': [],
    Allergies: [{ id: 'a1', nombre: 'Penicillin', detalle: 'Hives · moderate', desde: '2010' }],
    'Past surgery and hospitalization': [],
  },
  mateo: { Medication: [], 'Medical conditions': [], Allergies: [], 'Past surgery and hospitalization': [] },
}

export type EstadoTurno = 'Unconfirmed' | 'Confirmed' | 'Fulfilled' | 'Cancelled' | 'No show'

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
  { id: 't1', paciente: 'liseth', motivo: 'Implant consultation', fecha: '2026-12-09', hora: '10:00 - 11:00 AM', profesional: 'Dr. Elena Martinez', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Unconfirmed' },
  { id: 't2', paciente: 'liseth', motivo: 'Routine cleaning', fecha: '2027-01-14', hora: '9:30 - 10:15 AM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Confirmed' },
  { id: 't3', paciente: 'liseth', motivo: 'Comprehensive exam', fecha: '2026-11-12', hora: '11:54 AM - 12:30 PM', profesional: 'Dr. Elena Martinez', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Fulfilled' },
  { id: 't4', paciente: 'liseth', motivo: 'Follow-up', fecha: '2026-10-02', hora: '3:00 - 3:30 PM', profesional: 'Dr. Salgado', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Cancelled' },
  { id: 't5', paciente: 'mateo', motivo: 'Pediatric check-up', fecha: '2026-12-18', hora: '4:00 - 4:30 PM', profesional: 'Dr. Emily Chen', lugar: 'Los Angeles · 789 N Sunrise Street', estado: 'Unconfirmed' },
]

export type EstadoDocumento = 'Pending' | 'Signed' | 'Rejected'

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
  { id: 'd7', paciente: 'liseth', nombre: 'Informed Consent · Scaling and root planing', tipo: 'Consent', creado: '2026-08-10', estado: 'Signed', profesional: 'Dr. Emily Chen', firmado: '2026-08-11' },
  { id: 'd3', paciente: 'liseth', nombre: 'HIPAA Acknowledgement', tipo: 'Form', creado: '2026-08-03', estado: 'Signed', profesional: 'Front desk', firmado: '2026-08-03' },
  { id: 'd4', paciente: 'liseth', nombre: 'Financial Policy', tipo: 'Form', creado: '2026-08-03', estado: 'Signed', profesional: 'Front desk', firmado: '2026-08-04' },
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
  vence?: string
  pasos: { nombre: string; preguntas: Pregunta[] }[]
}

export const CUESTIONARIOS: Cuestionario[] = [
  {
    id: 'q1', paciente: 'liseth', grupo: 'Encounter', nombre: 'Chief complaint', vence: '2026-12-09',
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
    id: 'q2', paciente: 'liseth', grupo: 'Patient History', nombre: 'Medical conditions',
    descripcion: 'Current and past medical conditions relevant to care.',
    pasos: [
      {
        nombre: 'Heart',
        preguntas: [
          { id: 'mc1', texto: 'Have you ever had a heart condition?', tipo: 'yesno', requerida: true },
          { id: 'mc2', texto: 'Do you have high blood pressure?', tipo: 'yesno', requerida: true },
        ],
      },
      {
        nombre: 'Other',
        preguntas: [
          { id: 'mc3', texto: 'Do any of these apply to you?', tipo: 'multiple', opciones: ['Diabetes', 'Asthma', 'Thyroid disease', 'Bleeding disorder', 'None of these'] },
          { id: 'mc4', texto: 'Are you pregnant or nursing?', tipo: 'yesno' },
        ],
      },
    ],
  },
  {
    id: 'q3', paciente: 'liseth', grupo: 'Patient History', nombre: 'Social history',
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
  casos: Caso[]
}

export const PLANES: Plan[] = [
  {
    id: 'p1', paciente: 'liseth', nombre: 'Implant restoration', profesional: 'Dr. Elena Martinez', presentado: '2026-11-19', tipo: 'Comprehensive',
    casos: [
      {
        id: 'c1', nombre: 'Implant and crown on #19', tipo: 'Recommended', estado: 'Pending', visitas: 3,
        resumen: 'Replaces the missing lower left molar with an implant and a porcelain crown. Most durable option.',
        procedimientos: [
          { cdt: 'D6010', nombre: 'Surgical placement of implant body', diente: '19', fase: 1, monto: 2200, seguro: 1100 },
          { cdt: 'D6057', nombre: 'Custom fabricated abutment', diente: '19', fase: 2, monto: 850, seguro: 425 },
          { cdt: 'D6065', nombre: 'Implant supported porcelain crown', diente: '19', fase: 2, monto: 1450, seguro: 725 },
        ],
      },
      {
        id: 'c2', nombre: 'Three-unit bridge #18–#20', tipo: 'Alternative', estado: 'Pending', visitas: 2,
        resumen: 'Fills the gap with a fixed bridge anchored on the neighboring teeth. Fewer visits, needs to shape #18 and #20.',
        procedimientos: [
          { cdt: 'D6240', nombre: 'Pontic, porcelain fused to metal', diente: '19', fase: 1, monto: 1100, seguro: 550 },
          { cdt: 'D6750', nombre: 'Retainer crown, porcelain fused to metal', diente: '18, 20', fase: 1, monto: 2200, seguro: 1100 },
        ],
      },
    ],
  },
  {
    id: 'p2', paciente: 'liseth', nombre: 'Periodontal maintenance', profesional: 'Dr. Emily Chen', presentado: '2026-08-10', tipo: 'Focused',
    casos: [
      {
        id: 'c3', nombre: 'Scaling and root planing', tipo: 'Recommended', estado: 'Accepted', visitas: 2,
        resumen: 'Deep cleaning of the upper right and lower right quadrants.',
        procedimientos: [
          { cdt: 'D4341', nombre: 'Periodontal scaling and root planing, 4+ teeth', diente: 'UR', fase: 1, monto: 260, seguro: 208 },
          { cdt: 'D4341', nombre: 'Periodontal scaling and root planing, 4+ teeth', diente: 'LR', fase: 1, monto: 260, seguro: 208 },
        ],
      },
    ],
  },
]

export type Seguro = { orden: 'Primary' | 'Secondary'; aseguradora: string; plan: string; titular: string; relacion: string; vigencia: string }

export const SEGUROS: Record<string, Seguro[]> = {
  liseth: [{ orden: 'Primary', aseguradora: 'Delta Dental', plan: 'PPO Plus Premier', titular: 'Liseth Roman', relacion: 'Self', vigencia: '01/2026 – 12/2026' }],
  mateo: [{ orden: 'Primary', aseguradora: 'Delta Dental', plan: 'PPO Plus Premier', titular: 'Liseth Roman', relacion: 'Child', vigencia: '01/2026 – 12/2026' }],
}

export type Derivacion = { id: string; paciente: string; especialista: string; especialidad: string; fecha: string; estado: 'Sent' | 'Scheduled' }

export const DERIVACIONES: Derivacion[] = [
  { id: 'r1', paciente: 'liseth', especialista: 'Dr. Paul Navarro', especialidad: 'Oral surgeon', fecha: '2026-11-20', estado: 'Sent' },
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
