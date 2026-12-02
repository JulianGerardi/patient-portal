/* Modelo de los cuatro bloques clínicos del dashboard del paciente y de sus
   modales de alta (Figma 3751:76503 — "Patient Profile — Documents").

   Cada categoría tiene su propio formulario; la fila del popup, en cambio, es
   siempre la misma: nombre + badge de estado + "Since:" + una línea de detalle.
   Ese detalle nace del formulario de medicación, así que para las otras tres
   se arma con los campos que sí tienen. */

import { Clipboard, ClipboardList, Link2, PersonStanding, Pill, type LucideIcon } from 'lucide-react'

export type Estado = 'Prescribed' | 'Completed'

export type ClinicalItem = {
  id: string
  name: string
  status: Estado
  since: string
  detail: string
  /** Valores crudos del formulario, para que Edit precargue lo mismo. */
  campos: Record<string, string>
}

export type Categoria =
  | 'Allergies'
  | 'Medical conditions'
  | 'Medication'
  | 'Past surgery and hospitalization'

/* El ícono de cada bloque, el mismo en el Patient Dashboard y en los contadores de Clinical Mode (CAJA_ICONO). */
export const ICONO_CATEGORIA: Record<Categoria | 'Referrals', LucideIcon> = {
  Allergies: PersonStanding,
  'Medical conditions': Clipboard,
  Medication: Pill,
  'Past surgery and hospitalization': ClipboardList,
  Referrals: Link2,
}

export type Campo =
  | { tipo: 'buscador'; key: string; label: string; req?: boolean; opciones: string[] }
  | { tipo: 'texto'; key: string; label: string; req?: boolean; ph?: string }
  | { tipo: 'select'; key: string; label: string; req?: boolean; opciones: string[] }
  | { tipo: 'unidad'; key: string; opciones: string[] }
  | { tipo: 'fecha'; key: string; label: string; req?: boolean }
  | { tipo: 'notas'; key: string; label: string; req?: boolean; ph: string }
  | { tipo: 'titulo'; label: string }

export type ConfigCategoria = {
  /** Título del modal de alta, tal como está escrito en el Figma. */
  titulo: string
  /** Nombre real de la categoría, para el modal de edición y los toasts. */
  singular: string
  /** Campo que da nombre a la fila del listado. */
  principal: string
  campos: Campo[]
  resumen: (v: Record<string, string>) => string
}

const ESTADOS: Estado[] = ['Prescribed', 'Completed']

export const CONFIG: Record<Categoria, ConfigCategoria> = {
  Allergies: {
    titulo: 'New allergy',
    singular: 'Allergy',
    principal: 'allergy',
    campos: [
      { tipo: 'buscador', key: 'allergy', label: 'Allergy', req: true, opciones: ['Penicillin', 'Latex', 'Peanuts', 'Pollen', 'Ibuprofen', 'Shellfish'] },
      { tipo: 'select', key: 'status', label: 'Status', req: true, opciones: ESTADOS },
      { tipo: 'select', key: 'severity', label: 'Severity', req: true, opciones: ['Mild', 'Moderate', 'Severe'] },
      { tipo: 'select', key: 'reaction', label: 'Reaction', req: true, opciones: ['Rash', 'Swelling', 'Anaphylaxis', 'Nausea', 'Shortness of breath'] },
      { tipo: 'fecha', key: 'start', label: 'Approx start date', req: true },
      { tipo: 'fecha', key: 'end', label: 'Approx end date' },
      { tipo: 'notas', key: 'notes', label: 'Notes', ph: 'Add notes' },
    ],
    resumen: (v) => [v.severity, v.reaction].filter(Boolean).join(' - ').toUpperCase(),
  },

  'Medical conditions': {
    titulo: 'New medical condition',
    singular: 'Medical condition',
    principal: 'condition',
    campos: [
      { tipo: 'buscador', key: 'condition', label: 'Medical condition', req: true, opciones: ['Hypertension', 'Type 2 Diabetes', 'Asthma', 'Anemia', 'Hypothyroidism'] },
      { tipo: 'select', key: 'status', label: 'Status', req: true, opciones: ESTADOS },
      { tipo: 'fecha', key: 'start', label: 'Approx start date', req: true },
      { tipo: 'fecha', key: 'end', label: 'Approx end date' },
      { tipo: 'notas', key: 'notes', label: 'Notes', ph: 'Add notes' },
    ],
    resumen: (v) => v.notes || v.status.toUpperCase(),
  },

  Medication: {
    /* El Figma decía "New allergy"; corregido (anomalía 44, patient-dashboard.md 2026-11-30). */
    titulo: 'New medication',
    singular: 'Medication',
    principal: 'medication',
    campos: [
      { tipo: 'buscador', key: 'medication', label: 'Medication', req: true, opciones: ['Amoxicillin', 'Ibuprofen', 'Paracetamol', 'Omeprazole', 'Metformin'] },
      { tipo: 'texto', key: 'strength', label: 'Strength', req: true, ph: '500' },
      { tipo: 'unidad', key: 'strengthUnit', opciones: ['mg', 'g', 'ml', 'mcg'] },
      { tipo: 'select', key: 'form', label: 'Dosage form', req: true, opciones: ['Tablet', 'Capsule', 'Syrup', 'Injection'] },
      { tipo: 'select', key: 'status', label: 'Status', req: true, opciones: ESTADOS },
      { tipo: 'fecha', key: 'start', label: 'Approx start date', req: true },
      { tipo: 'fecha', key: 'end', label: 'Approx end date', req: true },
      { tipo: 'titulo', label: 'Direction for use' },
      { tipo: 'texto', key: 'dose', label: 'Dose', req: true, ph: '1' },
      { tipo: 'unidad', key: 'doseUnit', opciones: ['Tablet', 'Capsule', 'ml', 'Drop'] },
      { tipo: 'select', key: 'frequency', label: 'Frequency', req: true, opciones: ['Once daily', 'Twice daily', 'Three times daily', 'As needed'] },
      /* Notes obligatorio sólo acá (anomalía 46). */
      { tipo: 'notas', key: 'notes', label: 'Notes', req: true, ph: 'Add notes' },
    ],
    resumen: (v) => [v.dose, v.frequency].filter(Boolean).join(' - ').toUpperCase(),
  },

  'Past surgery and hospitalization': {
    titulo: 'New past surgery or hospitalization',
    singular: 'Past surgery or hospitalization',
    principal: 'surgery',
    campos: [
      { tipo: 'buscador', key: 'surgery', label: 'Past surgery or hospitalization', req: true, opciones: ['Appendectomy', 'Cesarean section', 'Tonsillectomy', 'Gallbladder removal', 'Hernia repair'] },
      /* Sin fecha de fin, como en el frame; la fecha va en la columna izquierda, como en los demás (Drawer → Specs → Fields). */
      { tipo: 'fecha', key: 'start', label: 'Approx start date', req: true },
      { tipo: 'notas', key: 'notes', label: 'Notes', ph: 'Add notes' },
    ],
    resumen: (v) => v.notes || '—',
  },
}

const MESES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

/* "27 / 04 / 26" -> "April 27, 2026". Si no se puede, devuelve lo tipeado. */
export function fechaLarga(texto: string) {
  const [d, m, y] = texto.split('/').map((x) => x.trim())
  const mes = MESES[Number(m) - 1]
  if (!d || !mes || !y) return texto
  return `${mes} ${Number(d)}, 20${y.padStart(2, '0')}`
}

let secuencia = 0
export const nuevoId = () => `ci-${++secuencia}`

/* Arma la fila del listado a partir de los valores del formulario. */
export function aItem(cat: Categoria, campos: Record<string, string>, id = nuevoId()): ClinicalItem {
  const c = CONFIG[cat]
  return {
    id,
    name: campos[c.principal] || 'Untitled',
    status: (campos.status as Estado) || 'Prescribed',
    since: fechaLarga(campos.start || ''),
    detail: c.resumen(campos),
    campos,
  }
}

const semilla = (cat: Categoria, filas: Record<string, string>[]) =>
  filas.map((f) => aItem(cat, f))

export const ITEMS_INICIALES: Record<Categoria, ClinicalItem[]> = {
  'Past surgery and hospitalization': semilla('Past surgery and hospitalization', [
    { surgery: 'Appendectomy', status: 'Prescribed', start: '27 / 04 / 26', notes: '10 - ONCE DAILY' },
    { surgery: 'Cesarean section', status: 'Completed', start: '27 / 04 / 26', notes: '5 - TWICE DAILY' },
    { surgery: 'Tonsillectomy', status: 'Prescribed', start: '27 / 04 / 26', notes: '6 - AS NEEDED' },
    { surgery: 'Gallbladder removal', status: 'Completed', start: '27 / 04 / 26', notes: '3 - ONCE DAILY' },
  ]),
  Allergies: semilla('Allergies', [
    { allergy: 'Penicillin', status: 'Prescribed', severity: 'Severe', reaction: 'Rash', start: '27 / 04 / 26' },
    { allergy: 'Latex', status: 'Completed', severity: 'Mild', reaction: 'Swelling', start: '27 / 04 / 26' },
    { allergy: 'Peanuts', status: 'Prescribed', severity: 'Severe', reaction: 'Anaphylaxis', start: '27 / 04 / 26' },
    { allergy: 'Pollen', status: 'Completed', severity: 'Moderate', reaction: 'Nausea', start: '27 / 04 / 26' },
  ]),
  'Medical conditions': semilla('Medical conditions', [
    { condition: 'Hypertension', status: 'Prescribed', start: '27 / 04 / 26', notes: '10 - ONCE DAILY' },
    { condition: 'Type 2 Diabetes', status: 'Completed', start: '27 / 04 / 26', notes: '5 - TWICE DAILY' },
    { condition: 'Asthma', status: 'Prescribed', start: '27 / 04 / 26', notes: '6 - AS NEEDED' },
    { condition: 'Anemia', status: 'Completed', start: '27 / 04 / 26', notes: '3 - ONCE DAILY' },
  ]),
  Medication: semilla('Medication', [
    { medication: 'Amoxicillin', status: 'Prescribed', strength: '500', strengthUnit: 'mg', form: 'Tablet', start: '27 / 04 / 26', end: '27 / 05 / 26', dose: '10', doseUnit: 'Tablet', frequency: 'Once daily', notes: 'Take after meals.' },
    { medication: 'Ibuprofen', status: 'Completed', strength: '400', strengthUnit: 'mg', form: 'Tablet', start: '27 / 04 / 26', end: '27 / 05 / 26', dose: '5', doseUnit: 'Tablet', frequency: 'Twice daily', notes: 'Stop if stomach pain appears.' },
    { medication: 'Paracetamol', status: 'Prescribed', strength: '1', strengthUnit: 'g', form: 'Tablet', start: '27 / 04 / 26', end: '27 / 05 / 26', dose: '6', doseUnit: 'Tablet', frequency: 'As needed', notes: 'For pain above 6/10.' },
    { medication: 'Omeprazole', status: 'Completed', strength: '20', strengthUnit: 'mg', form: 'Capsule', start: '27 / 04 / 26', end: '27 / 05 / 26', dose: '3', doseUnit: 'Capsule', frequency: 'Once daily', notes: 'Before breakfast.' },
  ]),
}
