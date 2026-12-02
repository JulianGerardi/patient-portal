import { armarHoja, completar, type Datos, type Hoja } from '@/pdfs/marco'
import { COMUNES, EJEMPLO_DISCUSION, PDFS, ejemploDe, htmlDe } from '@/pdfs/plantillas'
import { CLINICA, fecha, type Caso, type Documento, type Paciente, type Plan } from '@/data/portal'

/* Los documentos del portal con las plantillas de PDF de red-clone (src/pdfs): lo que se lee es lo que se imprime.
   Ver design-reference/portal.md, "PDFs". */

const plantilla = (id: string) => PDFS.find((p) => p.id === id)!
const dinero = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const sinDr = (n: string) => n.replace(/^Dr\.\s*/, '')

function comunes(paciente: Paciente): Datos {
  return {
    ...COMUNES,
    practice_initials: CLINICA.iniciales, practice_name: CLINICA.nombre, location_name: CLINICA.sede,
    location_address: CLINICA.direccion, practice_phone: CLINICA.telefono, practice_email: CLINICA.email,
    patient_name: paciente.nombre, patient_birth_date: `${paciente.nacimiento} (${paciente.edad} yrs)`, patient_id: paciente.numero,
    patient_phone: paciente.telefono, patient_email: paciente.email, patient_address: paciente.direccion,
  }
}
const firmaPaciente = (doc: Documento): Datos => (doc.estado === 'Signed' && doc.firmado ? { patient_signed_date: fecha(doc.firmado), patient_signature_image: '' } : { patient_signed_date: '' })

/* Formularios de recepción: no hay plantilla en red-clone, se arman con los mismos bloques de la hoja. */
const FORMULARIO: Hoja = {
  tipo: 'Patient form',
  titulo: '{{form_title}}',
  encabezado: { nombre: '{{issued_by}}', datos: [['Patient', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Patient ID', '{{patient_id}}'], ['Sent', '{{sent_date}}']] },
  secciones: [
    { titulo: 'Purpose', bloques: [{ tipo: 'texto', texto: '{{purpose}}' }] },
    { titulo: '{{details_title}}', bloques: [{ tipo: 'lista', lista: 'details', valor: '{{text}}', vacio: 'No content yet.' }] },
    { titulo: 'Patient acknowledgment', bloques: [{ tipo: 'lista', lista: 'acknowledgments', valor: '{{text}}', vacio: '' }] },
  ],
  firmas: [{ rol: 'Patient / legal guardian', prefijo: 'patient' }],
  pie: 'Patient form',
}
const textos = (l: string[]) => l.map((text) => ({ text }))
const RECONOCER = textos(['I have read and understood the information provided.', 'The information I gave is complete and accurate to the best of my knowledge.'])
const FORMULARIOS: Record<string, Datos> = {
  'Medical History Update': {
    purpose: 'Keep your health information up to date so your dentist can plan safe treatment.',
    details_title: 'Health information on file',
    details: textos(['Past medical conditions: no known medical conditions.', 'Current medications: ibuprofen 400 mg as needed.', 'Known allergies: penicillin (hives).', 'Past surgeries and/or hospitalizations: none reported.']),
  },
  'HIPAA Acknowledgement': {
    purpose: 'Confirms that you received the Notice of Privacy Practices of the practice.',
    details_title: 'How we use your information',
    details: textos(['To provide treatment and coordinate your care.', 'To bill and receive payment for the services we provide.', 'For practice operations, such as quality reviews and appointment reminders.', 'You may ask for a copy of your records or a restriction on how they are shared.']),
  },
  'Financial Policy': {
    purpose: 'Explains how payments, insurance and cancellations work at the practice.',
    details_title: 'Payment terms',
    details: textos(['Payment of the patient portion is due at the time of service.', 'We bill your insurance as a courtesy; you are responsible for any balance it does not pay.', 'Appointments cancelled with less than 24 hours notice may have a fee.']),
  },
}

/** La hoja de un documento del portal, según su tipo. */
export function hojaDocumento(doc: Documento, paciente: Paciente): string {
  const base = comunes(paciente)
  if (doc.tipo === 'Clinical note') {
    return completar(htmlDe(plantilla('clinical-note')), {
      ...ejemploDe(plantilla('clinical-note'), ''), ...base,
      provider_name: sinDr(doc.profesional), visit_date: fecha(doc.creado), visit_time: '09:00 AM to 10:00 AM',
      past_medical_conditions: [], past_surgeries: [],
      current_medications: [{ name: 'Ibuprofen', dose: '400', unit: 'mg', frequency: 'as needed', status: 'Active', start_date: '06/02/2026', notes: '' }],
      known_allergies: [{ allergen: 'penicillin', start_date: '05/11/2020', notes: '', reactions: [{ category: 'Skin', symptom: 'Hives' }], severity: 'Mild' }],
      has_ros: false, has_physical: false, has_extraoral: false,
      intraoral_findings: [{ finding: 'Missing tooth', location: '#19', details: 'Bone level adequate for implant placement' }],
      has_prescriptions: false, has_lab_orders: false, has_addenda: false,
      clinical_notes_html: '<p>Patient responsibilities were discussed, including daily care, regular maintenance appointments and routine examination of the oral tissues.</p><p>The patient was discharged to return home in satisfactory condition.</p>',
      provider_signed_date: fecha(doc.creado), provider_signature_image: '',
    })
  }
  const enviado = fecha(doc.creado)
  if (doc.tipo === 'Consent') {
    const procedimiento = doc.nombre.split(' · ')[1] ?? doc.nombre
    return completar(htmlDe(plantilla('procedure-consent')), {
      ...base, provider_name: sinDr(doc.profesional), consent_title: doc.nombre, procedure_name: procedimiento,
      appointment: enviado, sent_date: enviado,
      diagnosis: 'As discussed at your last visit.',
      clinical_findings: 'Recorded by your dentist in your clinical record.',
      nature_of_procedure: `Your dentist will perform the ${procedimiento.toLowerCase()} as explained at your visit, with local anesthesia if needed.`,
      risks: textos(['Sensitivity or discomfort for a few days.', 'Swelling or bleeding of the gums.', 'The result may need adjustments in a later visit.']),
      ...firmaPaciente(doc),
    })
  }
  return completar(armarHoja(FORMULARIO), {
    ...base, form_title: doc.nombre, issued_by: CLINICA.nombre, sent_date: enviado, acknowledgments: RECONOCER,
    ...(FORMULARIOS[doc.nombre] ?? { purpose: 'Please review this form before signing it.', details_title: 'Details', details: [] }),
    ...firmaPaciente(doc),
  })
}

/** El consentimiento del caso (aceptación o rechazo), como `hojaConsentimientoCaso` de red-clone. */
export function hojaCaso(plan: Plan, caso: Caso, paciente: Paciente): string {
  const total = caso.procedimientos.reduce((s, p) => s + p.monto, 0)
  const seguro = caso.procedimientos.reduce((s, p) => s + p.seguro, 0)
  const fases = [...new Set(caso.procedimientos.map((p) => p.fase))].sort()
  const presentado = fecha(plan.presentado)
  return completar(htmlDe(plantilla(caso.estado === 'Discarded' ? 'treatment-refusal' : 'treatment-acceptance')), {
    ...comunes(paciente), ...EJEMPLO_DISCUSION,
    provider_name: sinDr(plan.profesional), case_name: `${caso.nombre} (${caso.tipo})`, plan_date: presentado, sent_date: presentado,
    plan_type: caso.categoria, plan_type_description: caso.resumen,
    visits: fases.map((f) => {
      const ps = caso.procedimientos.filter((p) => p.fase === f)
      return {
        visit_name: `Visit ${f}`, visit_fee: dinero(ps.reduce((s, p) => s + p.monto, 0)),
        procedures: ps.map((p) => ({ phase: String(p.fase), code: p.cdt, description: p.nombre, anatomic_area: p.diente || '-', fee: dinero(p.monto), findings: [], diagnoses: [] })),
      }
    }),
    case_total: dinero(total), total_insurance_portion: dinero(seguro), deductible_applied: dinero(0),
    total_insurance_adjustments: dinero(0), total_patient_portion: dinero(total - seguro),
    patient_signed_date: caso.estado === 'Pending' ? '' : presentado, patient_signature_image: '',
    provider_signed_date: presentado, provider_signature_image: '',
  })
}
