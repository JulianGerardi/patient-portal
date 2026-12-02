/* Los PDFs que genera la plataforma. Salen de CON-4115 (los documentos de la ficha del paciente: consentimientos,
   treatment plans, lab orders, recetas, referrals y exámenes), de la Clinical note de Pending tasks y de CON-2923 (los
   consentimientos de aceptación y de rechazo del caso). `origen`: 'app' es la hoja que ya muestra la app (mismo
   contenido), 'propuesta' la armamos con los campos de Jira y espera el ok. Detalle en
   design-reference/figma/modulos/pdfs.md. */
import { armarHoja, type Bloque, type Columna, type Datos, type Firma, type Hoja, type Seccion } from './marco.ts'

export type Categoria = 'Clinical records' | 'Orders' | 'Treatment & consent'
export type Origen = 'app' | 'propuesta'

export interface Pdf {
  id: string
  categoria: Categoria
  nombre: string
  /** Cuándo se genera y desde dónde se abre. */
  cuando: string
  /** Quién lo firma; sin firmas, quién lo recibe. */
  firma: string
  origen: Origen
  /** Qué partes se completaron porque no vienen de la app ni de Jira. */
  completado?: string[]
  /** Qué cambió en la plantilla, lo último primero: [fecha ISO, qué]. Lo lee el backend en pdfs.json. Ver pdfs.md. */
  cambios: [string, string][]
  jira: string[]
  hoja: Hoja
  /** Los datos de ejemplo, específicos de este documento (los comunes van en COMUNES). */
  ejemplo: Datos
}

/* Lo que todos los documentos llevan: membrete de la clínica y datos del paciente. La clínica es la de la app
   (data/clinica.ts) y el paciente, John Smith de la ficha. */
export const COMUNES: Datos = {
  practice_initials: 'RD',
  practice_name: 'Red Dental Studio',
  location_name: 'Abril',
  location_address: 'Aroser Allee 97, 5 B, Berlin, 13407, C, AR',
  practice_phone: '+54 312321322',
  practice_email: 'abril@gmail.com',
  patient_name: 'John Smith',
  patient_birth_date: 'January 28, 1999 (27 yrs)',
  patient_id: '12345432',
  patient_phone: '(555) 234-5678',
  patient_email: 'john.smith@email.com',
  patient_address: 'Av Siempreviva 1237, 222, New York, 1232, NY, US',
  provider_name: 'Elena Martinez',
  provider_email: 'emartinez@confidentally.com',
}

const PROVIDER: Firma = { rol: 'Provider', prefijo: 'provider' }
const PACIENTE: Firma = { rol: 'Patient / legal guardian', prefijo: 'patient' }
const FIRMADO_PROVIDER = { provider_signed_date: 'November 25, 2026', provider_signature_image: '' }
const FIRMADO_PACIENTE = { patient_signed_date: 'November 25, 2026', patient_signature_image: '' }

/* Patient acknowledgment del consentimiento: el mismo texto que la hoja de la app (settings/ConsentDocument). */
/* Patient acknowledgment del consentimiento del procedimiento: los cuatro de red.dev (2026-11-29). */
const RECONOCIMIENTOS = [
  'I have read and understood the information provided.',
  'I had the opportunity to ask questions.',
  'My questions were answered to my satisfaction.',
  'I voluntarily consent to the proposed treatment.',
]
/* La descripción del procedimiento con sus findings y diagnósticos debajo, como los trae el evento del caso (CON-2204):
   el treatment plan y los consentimientos los muestran (pedido de Julián, 2026-11-27). */
const CELDA_PROCEDIMIENTO = '{{description}}{{#findings}}<span class="sub"><b>Finding:</b> {{description}}</span>{{/findings}}{{#diagnoses}}<span class="sub"><b>Diagnosis:</b> {{code}} · {{description}}</span>{{/diagnoses}}'
const COLS_PROCEDIMIENTO: Columna[] = [
  { titulo: 'Code', valor: '{{code}}', ancho: '9%' }, { titulo: 'Description', valor: CELDA_PROCEDIMIENTO }, { titulo: 'Area', valor: '{{anatomic_area}}', ancho: '12%' },
]
/* Los importes con los nombres de Estimate details (EstimateDetails): lo cobrado, lo del seguro, el ajuste del plan y lo
   del paciente suman el fee. La última fila de `importes` es lo que paga el paciente. */
const COLS_IMPORTES: Columna[] = [
  { titulo: 'Fee', valor: '{{fee}}', derecha: true, ancho: '10.5%' }, { titulo: 'Insurance', valor: '{{insurance_portion}}', derecha: true, ancho: '10.5%' },
  { titulo: 'Adjustment', valor: '{{insurance_adjustment}}', derecha: true, ancho: '11.5%' }, { titulo: 'Patient', valor: '{{patient_portion}}', derecha: true, ancho: '10.5%' },
]
const IMPORTES: Bloque = {
  tipo: 'importes',
  filas: [['Plan case total', '{{case_total}}'], ['Insurance portion', '{{total_insurance_portion}}'], ['Insurance adjustments', '{{total_insurance_adjustments}}'], ['Patient portion', '{{total_patient_portion}}']],
  nota: 'The patient portion includes {{deductible_applied}} of deductible. Estimates are not a guarantee of coverage or payment. Final insurance benefits and patient responsibility may vary.',
}

/* La nota clínica es texto (CON-2975): un finding de examen es "{finding} on #{tooth}/{surface} or location [details: (…)].({note})". */
const FINDING = '<li>{{finding}} on {{location}}{{#details}} [details: ({{details}})]{{/details}}.{{#note}} ({{note}}){{/note}}</li>'

/* Documents Uploaded, como el PDF de red.dev (archivo y peso) más el anexo donde va cada uno: los adjuntos siguen al
   documento, cada uno en su hoja (`Hoja.anexos`; Julián, 2026-11-27). */
const DOCUMENTOS: Bloque = { tipo: 'tabla', lista: 'attachments', vacio: 'No documents uploaded.', columnas: [
  { titulo: 'Annex', valor: '{{#has_file}}{{annex_label}}{{/has_file}}{{^has_file}}—{{/has_file}}', ancho: '12%' }, { titulo: 'File', valor: '{{name}}' }, { titulo: 'Type', valor: '{{file_type}}', ancho: '14%' }, { titulo: 'Size', valor: '{{file_size}}', derecha: true, ancho: '14%' },
] }

/* El caso del ejemplo (Restorative plan), con los importes que calcula Estimate details (data/estimaciones): cobertura
   del 100 % en D1, 80 % en D2-D4, 85 % permitido y $50 de deducible. Fee = seguro + ajuste + paciente. */
const PROC_ENDODONCIA = { phase: '1', code: 'D3330', description: 'Endodontic therapy, molar tooth', anatomic_area: '19', fee: '$1,100.00', insurance_portion: '$708.00', insurance_adjustment: '$165.00', patient_portion: '$227.00', findings: [{ description: 'Periapical radiolucency' }], diagnoses: [{ code: 'K04.5', description: 'Chronic apical periodontitis' }] }
const PROC_PROFILAXIS = { phase: '1', code: 'D1110', description: 'Prophylaxis, adult', anatomic_area: 'Full mouth', fee: '$80.00', insurance_portion: '$72.00', insurance_adjustment: '$8.00', patient_portion: '$0.00', findings: [], diagnoses: [] }
const PROC_CORONA = { phase: '1', code: 'D2740', description: 'Crown, porcelain/ceramic', anatomic_area: '19', fee: '$1,250.00', insurance_portion: '$850.00', insurance_adjustment: '$187.50', patient_portion: '$212.50', findings: [{ description: 'Deep caries' }], diagnoses: [{ code: 'K02.52', description: 'Dental caries penetrating into dentin' }] }
const TOTALES_CASO = { case_total: '$2,430.00', total_insurance_portion: '$1,630.00', total_insurance_adjustments: '$360.50', total_patient_portion: '$439.50', deductible_applied: '$50.00' }


/* El consentimiento del caso, como el documento "Dental Treatment Plan & Informed Consent" de red.dev: el mismo para la
   aceptación (el caso aceptado) y el rechazo (cada caso descartado); cambia el importe y la sección final. Los textos
   fijos son los de red.dev; Plan discussion llega según el tipo de plan. Ver pdfs.md y clinical-mode.md (2026-11-29). */
const ul = (items: string[]) => `<ul class="lista">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const p_ = (s: string) => `<p class="texto">${s}</p>`
/** Las afirmaciones del consentimiento del caso: la app las pide antes de la firma del paciente. */
export const AFIRMACIONES = [
  'I understand the benefits, risks/limitations, alternatives, and the consequences of no treatment.',
  'My goals, timeline, and financial considerations have been discussed.',
  'I have read this document, had my questions answered, and understand my responsibilities.',
]
const CONDICIONES: Seccion[] = [
  { titulo: 'Purpose, scope, and shared understanding', bloques: [{ tipo: 'texto', texto: 'This plan was developed to achieve the goal stated above. The recommended procedures, sequence, and timing are designed to meet that goal safely and predictably. This plan is designed as a complete system; partial completion may compromise outcomes. No guarantee or warranty has been made regarding the outcome of treatment. Plan risks include those that a reasonable person would consider significant in deciding whether to proceed.' }] },
  { titulo: 'Plan modification', bloques: [{ tipo: 'texto', texto: 'The plan may need to change based on clinical findings, healing response, unforeseen conditions, patient preferences, and/or financial considerations. If material changes are recommended, they will be discussed with you and documented.' }] },
  { titulo: 'Changes in goals or preferences', bloques: [{ tipo: 'libre', html: p_('If you change the purpose of care (for example, selective/cosmetic care, delaying phases, or declining key steps):') + ul([
    'Outcomes may be worse or unpredictable.', 'The provider may revise the plan.', 'A new consent and/or financial agreement may be required.', 'The provider may determine it is not appropriate or safe to continue.',
  ]) }] },
  { titulo: 'Partial treatment / withdrawal', bloques: [{ tipo: 'libre', html: ul([
    'Starting but not completing the plan may worsen your condition or lead to unpredictable outcomes.',
    'If you stop treatment after it has begun, you remain responsible for services already provided and any services currently in process.',
    'No refunds are provided for completed services.',
    'Laboratory, imaging, tests, reports, implant, and other custom material costs already incurred may still be owed.',
    'The provider is not responsible for outcomes related to incomplete treatment.',
  ]) }] },
  { titulo: 'Patient responsibilities', bloques: [{ tipo: 'libre', html: ul([
    'Attend scheduled appointments and follow the recommended sequence.', 'Follow home care and post-treatment instructions.',
    'Tell us about changes in your health, medications, or allergies.', 'Communicate concerns or changes in preferences promptly.',
    'Missed appointments or delays may require re-evaluation and/or retreatment and may result in additional charges.',
  ]) }] },
  { titulo: 'Provider discretion and safety', bloques: [{ tipo: 'libre', html: p_('Treatment may be modified, delayed, or discontinued by the provider based on changes in clinical findings, inability to achieve conditions consistent with the standard of care, patient noncompliance, or other factors that compromise safe and effective treatment. This includes but is not limited to the following:') + ul([
    'Clinical conditions change or treatment cannot be completed to an acceptable standard of care.', 'A referral to a specialist or a different setting is recommended.',
    'Repeated noncompliance prevents safe, effective, or predictable care.', 'Behavior that interferes with the safe, respectful, and effective delivery of care.',
    'Communication breaks down or mutual trust is lost such that effective care is not possible.',
  ]) + p_('If treatment is discontinued, when possible the office will provide reasonable notice and, upon request, assist with referral and/or transfer of records. You remain responsible for services already provided.') + p_('All records are handled in accordance with applicable privacy laws, including the Health Insurance Portability and Accountability Act (HIPAA), and our Notice of Privacy Practices.') }] },
  { titulo: 'Affirmations', bloques: [{ tipo: 'casillas', marcada: 'patient_signed_date', items: AFIRMACIONES }] },
]
const AUTORIZACION = 'I accept this treatment plan and its conditions and authorize the provider to proceed with the recommended and agreed-upon components. I understand this is plan-level consent and that additional procedure-specific consents may be obtained at the time of treatment. I confirm that I have the legal authority to provide consent for this treatment. I understand that I may withdraw consent at any time prior to or during treatment, which may require modification or discontinuation of care. All sections of this document were reviewed and completed prior to signing.'
const RECHAZO = p_('I acknowledge that my provider has explained my condition, the recommended treatment plan and the reasonable alternative treatment options available to me, including the option of no treatment.')
  + p_('I understand that for each option presented, the provider discussed in terms I understand:') + ul([
    'the purpose of the treatment;', 'the expected benefits;', 'the risks and possible complications;', 'the likely limitations of the treatment;',
    'the expected consequences of delaying or declining treatment; and',
    'the possible development complications, progression to irreversible state, or the possible need for more extensive treatment in the future if care is postponed or refused.',
  ])
  + p_('I further acknowledge that I had the opportunity to ask questions and that my questions were answered to my satisfaction. At this time, I voluntarily choose to decline this treatment plan.')
  + p_('I understand that by declining one or more of the treatment options offered, I may increase the risk of pain, infection, progression of disease, worsening of my condition, loss of function, need for more extensive future treatment, treatment failure, and other complications, which may be serious or irreversible depending on my condition. Future needs may be more extensive, complex, or costly treatment.')
  + p_('If I have elected a limited, interim, or less comprehensive option, I understand that such treatment may not be the provider&#39;s preferred or optimal recommendation, may have reduced durability or predictability, and may not fully address the underlying condition.')
  + p_('I understand that no guarantees or assurances have been made regarding the outcome of any accepted, declined, delayed, or limited treatment option.')
  + p_('I voluntarily accept responsibility for the consequences that may result from declining any recommended or alternative treatment option(s), including the decision to postpone treatment or proceed with a more limited option.')
  + p_('I understand that I may request re-evaluation in the future; however, future treatment recommendations, timing, provider availability, fees, and prognosis may change based on changes in my condition or other circumstances.')
const ATESTACION: Seccion = { titulo: 'Provider attestation', bloques: [{ tipo: 'libre', html: p_('I, {{provider_name}}, hereby attest that:') + ul([
  'Risks, benefits, alternatives, and consequences of the proposed treatment plan were discussed in detail with the patient/guardian.',
  'The patient was given a full opportunity to ask questions, and all questions were answered satisfactorily.',
  'Patient education materials were reviewed and provided.', 'Discussion occurred in understandable language/terms.',
  'Patient demonstrated understanding and appears capacity to consent.', 'Financial policies were explained.',
  'No guarantees of outcomes were made.', 'This plan reflects the current standard of care.',
]) }] }
const NOTA_ESTIMADO = 'Insurance estimates are NOT guarantees of payment. Patient responsible for all balances.'
/* La lista de cada tema de Plan discussion: sale según el tipo de plan (Treatment Plan Category de red.dev). */
const DISCUSION: Bloque[] = [
  ['Benefits and goals', 'benefits'], ['Risks', 'risks'], ['Alternatives', 'alternatives'], ['Indications', 'indications'], ['Consequences of no treatment', 'consequences'],
].map(([rotulo, lista]): Bloque => ({ tipo: 'lista', rotulo, lista: lista!, valor: '{{text}}', vacio: 'None.' }))
/* Ejemplo: el tipo Definitive / Rehabilitation de red.dev. */
const textos = (xs: string[]) => xs.map((text) => ({ text }))
export const EJEMPLO_DISCUSION = {
  plan_type: 'Definitive / Rehabilitation',
  plan_type_description: 'Definitive restorative/rehabilitative care after disease is controlled; may include elective care.',
  benefits: textos(['Assessment of condition and risks.', 'Aim to improve treatment predictability and long-term stability.', 'Align care with patient goals, timeline, and budget.', 'Management of disease burden.', 'Dental risk reduction.']),
  risks: textos(['Diagnostic uncertainty; findings may change sequencing or recommendations.', 'Treatment plan may need modification based on response to therapy or new information.', 'Staged treatment requires multiple visits and time commitment.', 'No guarantee of outcomes; may require retreatment or different approach.', 'Plan-level consent covers overall treatment approach; specific procedures and their risks/benefits will be reviewed separately if recommended.']),
  alternatives: textos(['Palliative care / temporization only.', 'Different sequencing or phased approach.', 'Referral to specialist.', 'No treatment.', 'Different restorative options/materials (direct vs indirect; fixed vs removable).']),
  indications: textos(['After stabilization/disease control, definitive restorative care may be recommended to restore function and/or esthetics.', 'Need to coordinate sequencing across conditions to optimize stability and reduce the chance of rework or retreatment.']),
  consequences: textos(['Irreversible progression of disease.', 'Loss of currently available treatment options.', 'Worsening treatment conditions.']),
}
const celdaLista = (lista: string, valor: string) => `{{#${lista}}}<span class="sub">${valor}</span>{{/${lista}}}{{^${lista}}}None{{/${lista}}}`
const COLS_RESUMEN: Columna[] = [
  { titulo: 'CDT procedure', valor: '{{code}} - {{description}}' }, { titulo: 'Tooth/area', valor: '{{anatomic_area}}', ancho: '11%' },
  { titulo: 'Finding', valor: celdaLista('findings', '{{description}}'), ancho: '18%' }, { titulo: 'Diagnosis', valor: celdaLista('diagnoses', '{{code}} · {{description}}'), ancho: '20%' },
  { titulo: 'Phase', valor: '{{phase}}', ancho: '7%' }, { titulo: 'Fee', valor: '{{fee}}', derecha: true, ancho: '11%' },
]

function consentimientoCaso(tipo: 'acceptance' | 'refusal'): Pdf {
  const acepta = tipo === 'acceptance'
  return {
    id: acepta ? 'treatment-acceptance' : 'treatment-refusal',
    categoria: 'Treatment & consent',
    nombre: acepta ? 'Treatment acceptance consent' : 'Informed refusal',
    cuando: acepta
      ? 'Generated and sent when every case of the treatment plan has a decision; one for the accepted case. Opens from the consent card of the case.'
      : 'Generated and sent with the acceptance consent; one for each discarded case. Opens from the consent card of the case.',
    firma: 'The patient (or legal guardian) and the provider.',
    origen: 'app',
    completado: ['Section order and titles in the style of our PDFs'],
    cambios: [
      ['2026-11-29', 'Rebuilt like the red.dev "Dental Treatment Plan & Informed Consent": plan type, summary by visit (CDT procedure, Tooth/area, Finding, Diagnosis, Phase, Fee), estimate, plan discussion by plan type, the plan conditions, affirmations, ' + (acepta ? 'authorization and consent' : 'declination / informed refusal') + ' and provider attestation. The app opens it from the consent card'],
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Findings and diagnoses under each procedure' + (acepta ? '; amounts like the treatment plan' : '')],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: acepta ? ['CON-2923', 'CON-2715', 'CON-3571', 'CON-2204', 'CON-4115'] : ['CON-2923', 'CON-2716', 'CON-2204', 'CON-4115'],
    hoja: {
      tipo: 'Treatment plan & consent',
      titulo: 'Dental Treatment Plan & Informed Consent',
      aviso: '<p class="aviso">This document is part of your clinical record and outlines the agreed-upon treatment plan and informed consent.</p>',
      encabezado: { nombre: '{{provider_name}}', datos: [['Patient', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Treatment plan', '{{case_name}}'], ['Plan date', '{{plan_date}}'], ['Plan type', '{{plan_type}}'], ['Consent sent', '{{sent_date}}']] },
      secciones: [
        { titulo: 'Treatment plan summary', bloques: [
          { tipo: 'texto', texto: '{{plan_type_description}}' },
          { tipo: 'grupos', lista: 'visits', titulo: '{{visit_name}} · {{visit_fee}}', tabla: { lista: 'procedures', vacio: 'No procedures.', columnas: COLS_RESUMEN } },
          { tipo: 'importes', filas: acepta
            ? [['Total case estimate', '{{case_total}}'], ['Estimated insurance portion', '{{total_insurance_portion}}'], ['Estimated deductible applied', '{{deductible_applied}}'], ['Estimated insurance adjustments', '{{total_insurance_adjustments}}'], ['Estimated patient portion', '{{total_patient_portion}}']]
            : [['Total case estimate', '{{case_total}}']],
            nota: NOTA_ESTIMADO },
        ] },
        { titulo: 'Plan discussion', bloques: DISCUSION },
        ...CONDICIONES,
        acepta
          ? { titulo: 'Authorization and consent', bloques: [{ tipo: 'texto', texto: AUTORIZACION }] }
          : { titulo: 'Declination of treatment / informed refusal', bloques: [{ tipo: 'libre', html: RECHAZO }] },
        ATESTACION,
      ],
      firmas: [PACIENTE, PROVIDER],
      pie: acepta ? 'Informed consent for dental treatment' : 'Informed refusal of dental treatment',
    },
    ejemplo: {
      case_name: acepta ? 'Restorative plan' : 'Extraction and implant', plan_date: '11/20/2026', sent_date: '11/25/2026 — 10:30 AM',
      ...EJEMPLO_DISCUSION,
      visits: acepta
        ? [{ visit_name: 'Visit 1', visit_fee: '$1,180.00', procedures: [PROC_ENDODONCIA, PROC_PROFILAXIS] }, { visit_name: 'Visit 2', visit_fee: '$1,250.00', procedures: [PROC_CORONA] }]
        : [{ visit_name: 'Visit 1', visit_fee: '$2,350.00', procedures: [
          { phase: '1', code: 'D7140', description: 'Extraction, erupted tooth', anatomic_area: '19', fee: '$250.00', findings: [{ description: 'Periapical radiolucency' }], diagnoses: [{ code: 'K04.5', description: 'Chronic apical periodontitis' }] },
          { phase: '2', code: 'D6010', description: 'Implant body, endosteal', anatomic_area: '19', fee: '$2,100.00', findings: [], diagnoses: [] },
        ] }],
      ...(acepta ? TOTALES_CASO : { case_total: '$2,350.00' }),
      ...FIRMADO_PACIENTE, ...FIRMADO_PROVIDER,
    },
  }
}

export const PDFS: Pdf[] = [
  {
    id: 'clinical-note',
    categoria: 'Clinical records',
    nombre: 'Clinical note',
    cuando: 'Generate Clinical Note in Clinical Mode (as many times as needed until it is signed), or on its own when the encounter closes after 48 hours. View PDF in Patient Summary (the eye of each encounter), Pending tasks and patient documents; Download in Patient Summary.',
    firma: 'Only the provider: name and date. Addenda are signed by their author.',
    origen: 'app',
    completado: [
      'Sections, texts and order from the clinical notes of red.dev (Patient Summary, 2026-11-28): Medical History; Exams with Review of Systems, Vital Signs, Physical, Extraoral and Intraoral; Prescription; Lab Order; Additional Notes and the provider',
      'Dental Assessment, Radiographic and Periodontal exams, Treatment Plan, Operative Report, Workflows, Referral and the encounter questionnaires: from Jira (CON-2975, CON-3081, CON-3605, CON-3668); not in the red.dev notes we saw',
      'Addenda (CON-2730), after the signature',
    ],
    cambios: [
      ['2026-11-28', 'Content of the red.dev clinical notes: Exams with Review of Systems (table), Vital Signs (table), Physical, Extraoral and Intraoral Examination; Prescription, Lab Order and Referral in singular with the red.dev texts. New variables: has_ros, ros, vitals, has_physical, physical, has_extraoral, extraoral_findings, has_intraoral, intraoral_findings, documents_sent, case, expected_return, tooth. Removed: exams, height_in, weight_lb'],
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Complete note from the reconstruction spec: Vital Signs, Medical History, Exams, Consent Summary, Operative Report, Workflows, orders and addenda after the signature; strict omission (a section without activity does not print)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-2975', 'CON-3081', 'CON-3605', 'CON-3668', 'CON-2727', 'CON-2728', 'CON-2730', 'CON-2731', 'CON-2816', 'CON-2617', 'CON-1619', 'CON-2055', 'CON-2191', 'CON-2615', 'CON-2614', 'CON-2616', 'CON-2620', 'CON-2621', 'CON-2937', 'CON-2641', 'CON-2643', 'CON-4115'],
    hoja: {
      tipo: 'Dental clinical note',
      titulo: '{{patient_name}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Date of birth', '{{patient_birth_date}}'], ['Date of visit', '{{visit_date}} — {{visit_time}}'], ['Contact', '{{patient_phone}}']] },
      aviso: '{{#auto_generated}}<p class="aviso">Generated automatically when the encounter closed after 48 hours without activity. Workflow narratives are not included.</p>{{/auto_generated}}',
      secciones: [
        { titulo: 'Medical History', bloques: [
          { tipo: 'libre', html: `<p class="rotulo">Past medical conditions:{{^past_medical_conditions}} <span>Patient reports no known medical conditions.</span>{{/past_medical_conditions}}</p>
<ul class="lista">{{#past_medical_conditions}}<li>{{name}} {{status}} ({{start_date}}).{{#notes}} {{notes}}{{/notes}}</li>{{/past_medical_conditions}}</ul>` },
          { tipo: 'lista', rotulo: 'Current medications:', lista: 'current_medications', vacio: 'Patient reports no current medications.', valor: '<b>{{name}}</b> {{dose}} {{unit}} · {{frequency}} · {{status}} ({{start_date}}).{{#notes}} {{notes}}{{/notes}}' },
          { tipo: 'lista', rotulo: 'Known allergies:', lista: 'known_allergies', vacio: 'No known allergies reported.', valor: 'Allergy to {{allergen}} ({{start_date}}).{{#notes}} {{notes}}{{/notes}}<ul class="lista">{{#reactions}}<li>{{category}} – {{symptom}}</li>{{/reactions}}{{#severity}}<li>Severity: {{severity}}</li>{{/severity}}</ul>' },
          { tipo: 'lista', rotulo: 'Past surgeries and/or hospitalizations:', lista: 'past_surgeries', vacio: 'No past surgeries or hospitalizations reported.', valor: '{{name}} ({{date}}).' },
          { tipo: 'narrativas', lista: 'encounter_questionnaires', titulo: '{{name}}', texto: '{{narrative}}' },
          { tipo: 'libre', html: '{{#has_history_questionnaires}}<h3>Patient History</h3>{{#history_questionnaires}}<div class="narrativa"><p class="narrativa-titulo">{{name}}<span>Completed on {{completed_at}}</span></p><p>{{narrative}}</p></div>{{/history_questionnaires}}{{/has_history_questionnaires}}' },
        ] },
        { titulo: 'Exams', si: 'has_exams', bloques: [{ tipo: 'libre', html: `{{#has_ros}}<h3>Review of Systems (ROS)</h3>
<p>The review of systems was performed to evaluate the presence or absence of symptoms across major body systems.</p>
<table class="tabla"><thead><tr><th style="width:30%">System</th><th style="width:35%">Negative</th><th>Positive</th></tr></thead><tbody>{{#ros}}<tr><td>{{system}}</td><td>{{negative}}</td><td>{{positive}}</td></tr>{{/ros}}</tbody></table>{{/has_ros}}
{{#has_vitals}}<h3>Vital Signs</h3>
<p>Patient vitals were taken:</p>
<table class="tabla"><thead><tr><th style="width:50%">Measurement</th><th>Value</th></tr></thead><tbody>{{#vitals}}<tr><td>{{measurement}}</td><td>{{value}}</td></tr>{{/vitals}}</tbody></table>
{{#out_of_range_values}}<p><b>Out of range values:</b> {{out_of_range_values}}.</p>{{/out_of_range_values}}{{#vitals_notes}}<p><b>Notes:</b> {{vitals_notes}}</p>{{/vitals_notes}}{{/has_vitals}}
{{#has_physical}}<h3>Physical Examination</h3>
<p>A physical examination was performed to assess the patient’s overall health status.</p>
{{#physical}}<p class="rotulo">{{area}}:</p><p>{{#positive}}Positive for <b>{{term}}</b>{{/positive}}{{^positive}}Negative for {{term}}{{/positive}}{{#note}} ({{note}}){{/note}}.</p>{{/physical}}{{/has_physical}}
{{#has_extraoral}}<h3>Extraoral Examination</h3>
<p>The extraoral examination revealed:</p>
<ul class="lista">{{#extraoral_findings}}<li>{{finding}} on <b>{{location}}</b>{{#details}} ({{details}}){{/details}}.</li>{{/extraoral_findings}}</ul>
<p>All other extraoral structures appeared normal.</p>{{/has_extraoral}}
{{#has_intraoral}}<h3>Intraoral Examination</h3>
<p>The intraoral examination identified:</p>
<ul class="lista">{{#intraoral_findings}}<li>{{finding}} on <b>{{location}}</b>{{#details}} ({{details}}){{/details}}.</li>{{/intraoral_findings}}</ul>
<p>All other intraoral structures appeared normal.</p>{{/has_intraoral}}
{{#dental_assessment}}<div class="bloque"><p class="bloque-titulo">Dental Assessment ({{dental_assessment_date}}):</p>{{#dental_assessment_no_findings}}<p>The dental assessment showed no significant findings; dentition appears healthy.</p>{{/dental_assessment_no_findings}}<ul class="lista">{{#dental_assessment_findings}}${FINDING}{{/dental_assessment_findings}}</ul>{{#dental_assessment_reviewed}}<p>Dental assessment reviewed: stable with no changes from last exam; prior findings unchanged.{{#dental_assessment_review_note}} Note: {{dental_assessment_review_note}}{{/dental_assessment_review_note}}</p>{{/dental_assessment_reviewed}}</div>{{/dental_assessment}}
{{#radiographic_exams}}<div class="bloque"><p class="bloque-titulo">Radiographic Examination ({{exam_date}}):</p>{{#no_findings}}<p>The radiographic examination indicated no abnormalities; all structures are within normal limits.</p>{{/no_findings}}{{#has_findings}}<p>The radiographic examination revealed:</p><ul class="lista">{{#findings}}${FINDING}{{/findings}}</ul>{{/has_findings}}{{#reviewed}}<p>Radiographic findings reviewed: stable and unchanged from prior radiographs; no new issues.{{#review_note}} Note: {{review_note}}{{/review_note}}</p>{{/reviewed}}</div>{{/radiographic_exams}}
{{#periodontal_exams}}<div class="bloque"><p class="bloque-titulo">Periodontal Examination ({{exam_date}}):</p>{{#reviewed}}<p>Periodontal chart reviewed: no changes since prior charting; status stable.</p>{{/reviewed}}{{#new_charting}}<p>A new periodontal charting was performed, with the following clinically significant findings documented individually for each tooth and respective surfaces.</p>
{{#has_probing_depths}}<p class="rotulo">Probing Depths (≥ 4 mm)</p><ul class="lista">{{#probing_depths}}<li>#{{tooth}} {{surface}}: +{{value}} mm.</li>{{/probing_depths}}</ul>{{/has_probing_depths}}
{{#has_gingival_margin}}<p class="rotulo">Gingival Margin Levels (including +1 mm recession and overgrowth)</p>{{#has_recession}}<p>Recession (+1 mm or greater):</p><ul class="lista">{{#recession}}<li>#{{tooth}} {{surface}}: +{{value}} mm.</li>{{/recession}}</ul>{{/has_recession}}{{#has_overgrowth}}<p>Overgrowth (negative values):</p><ul class="lista">{{#overgrowth}}<li>#{{tooth}} {{surface}}: -{{value}} mm.</li>{{/overgrowth}}</ul>{{/has_overgrowth}}{{/has_gingival_margin}}
{{#has_bleeding}}<p class="rotulo">Bleeding on probing</p><ul class="lista">{{#bleeding}}<li>#{{tooth}} {{surface}}.</li>{{/bleeding}}</ul>{{/has_bleeding}}
{{#has_suppuration}}<p class="rotulo">Suppuration</p><ul class="lista">{{#suppuration}}<li>#{{tooth}} {{surface}}.</li>{{/suppuration}}</ul>{{/has_suppuration}}{{/new_charting}}</div>{{/periodontal_exams}}` }] },
        { titulo: 'Treatment Plan', si: 'has_treatment_plan', bloques: [{ tipo: 'libre', html: `{{#has_treatment_cases}}<p>Treatment plan(s) were proposed that included the following sequence(s) of events for each option presented:</p>
{{#treatment_cases}}<div class="bloque"><p class="bloque-titulo">{{name}} – {{case_type}}{{#recommended}} (Recommended){{/recommended}} · Est. total cost: {{total}}</p>{{#visits}}<p>{{visit_name}} (Est. cost: {{visit_cost}})</p><ul class="lista">{{#procedures}}<li><b>{{code}}</b> — {{description}}{{#anatomic_area}} — {{anatomic_area}}{{/anatomic_area}}.</li>{{/procedures}}</ul>{{/visits}}<p>Patient Decision: {{decision}}</p></div>{{/treatment_cases}}{{/has_treatment_cases}}
{{#consent_presented}}<p><b>Consent Summary:</b> The treatment plan(s) presented, including full BRAINS discussion (Benefits, Risks, Alternatives, Including No Treatment, and Sensible Expectations) for each individual option, were thoroughly reviewed and discussed with the patient in clear, understandable language.</p>
<p>All procedures, potential complications, prognosis, financial implications, treatment sequences, and patient decisions (accepted/declined) for every presented plan were explained in detail. The patient had ample opportunity to ask questions, which were fully answered to their satisfaction. Patient verbalized understanding of each proposed treatment option, associated risks (including but not limited to infection, pain, nerve injury, failure rates &lt;5%, tooth fracture), benefits, reasonable alternatives, and consequences of declination or no treatment.</p>
<p>Written informed consent forms were recorded separately for each presented treatment plan (accepted and/or declined options). All patient decisions have been documented accordingly.</p>{{/consent_presented}}
{{#has_accepted_consents}}<p class="rotulo">The following informed consent(s) were accepted by the patient:</p><ul class="lista">{{#accepted_consents}}<li>{{consent_name}} – {{plan_name}}</li>{{/accepted_consents}}</ul>{{/has_accepted_consents}}` }] },
        { titulo: 'Operative Report', si: 'has_procedures', bloques: [
          { tipo: 'subtitulo', texto: 'Procedure' },
          { tipo: 'libre', html: '<ul class="lista">{{#procedures}}<li><b>{{code}}</b> — {{description}}{{#location}} on <b>{{location}}</b>{{/location}} <em>[{{status}}]</em>.</li>{{/procedures}}</ul>' },
        ] },
        { titulo: 'Workflows', si: 'has_workflows', bloques: [
          { tipo: 'narrativas', lista: 'workflows', titulo: '{{workflow_name}}', texto: '{{narrative}}' },
        ] },
        { titulo: 'Prescription', si: 'has_prescriptions', bloques: [{ tipo: 'libre', html: `<p>The following medication(s) was prescribed to the patient:</p>
{{#prescriptions}}<div class="tarjeta">{{#medications}}<div class="bloque"><p><b>{{drug}}</b> {{strength}}.</p><p>Take {{dose}} {{frequency}} for {{duration}}.</p><p>Dosage form: {{dosage_form}}.</p></div>{{/medications}}{{#indications}}<p>Indications: {{indications}}</p>{{/indications}}<p>Documents sent: {{documents_sent}}</p></div>{{/prescriptions}}` }] },
        { titulo: 'Lab Order', si: 'has_lab_orders', bloques: [{ tipo: 'libre', html: `{{#lab_orders}}<div class="tarjeta"><p>Lab order sent to {{laboratory}}.</p><p>Lab work requested: {{work_requested}}</p>{{#case}}<p><b>Case:</b> {{case}}</p>{{/case}}<ul class="lista">{{#lab_treatments}}<li>{{description}}{{#tooth}} — #{{tooth}}{{/tooth}}.</li>{{/lab_treatments}}</ul>{{#special_instructions}}<p>Special instructions: {{special_instructions}}</p>{{/special_instructions}}<p>Documents sent: {{documents_sent}}</p><p>Expected return: {{expected_return}}</p></div>{{/lab_orders}}` }] },
        { titulo: 'Referral', si: 'has_referrals', bloques: [{ tipo: 'libre', html: `{{#referrals}}<div class="tarjeta"><p>Referral sent to {{referral}}{{#specialties}} ({{specialties}}){{/specialties}}.</p><ul class="lista">{{#referral_procedures}}<li>{{description}}{{#tooth}} — #{{tooth}}{{/tooth}}.</li>{{/referral_procedures}}</ul>{{#notes}}<p>Notes: {{notes}}</p>{{/notes}}<p>Documents sent: {{documents_sent}}</p></div>{{/referrals}}` }] },
        { titulo: 'Additional Notes', si: 'clinical_notes_html', bloques: [{ tipo: 'html', variable: 'clinical_notes_html' }] },
      ],
      firmas: [PROVIDER],
      posdata: [
        { titulo: 'Addenda', si: 'has_addenda', bloques: [
          { tipo: 'nota', texto: 'Added after the note was signed. They do not change the signed note.' },
          { tipo: 'narrativas', lista: 'addenda', titulo: 'Addendum by {{author}}', detalle: '{{created_at}}', texto: '{{text}}<span class="firmado">Signed electronically by {{author}} · {{signed_date}}</span>' },
        ] },
      ],
      pie: 'Dental clinical note',
    },
    /* El ejemplo es la nota más completa de red.dev que pasó Julián (2026-11-28), con el paciente de la ficha. */
    ejemplo: {
      visit_date: 'August 20, 2026', visit_time: '02:34 PM to 03:20 PM',
      auto_generated: false,
      past_medical_conditions: [{ name: 'Diabetes mellitus type 1', status: 'Chronic', start_date: '06/02/2026', notes: 'Controlled with insulin.' }],
      current_medications: [
        { name: 'Clonazepam', dose: '2', unit: 'mg', frequency: 'as needed', status: 'Suspended', start_date: '06/02/2026', notes: '' },
        { name: 'Ibuprofen', dose: '400', unit: 'mg', frequency: 'as needed', status: 'Suspended', start_date: '07/02/2026', notes: '' },
      ],
      known_allergies: [
        { allergen: 'sulfa drugs', start_date: '05/11/2026', notes: '', reactions: [{ category: 'Anaphylactic', symptom: 'Difficulty Breathing' }], severity: 'Moderate' },
        { allergen: 'lidocaine', start_date: '06/02/2026', notes: '', reactions: [{ category: 'Anaphylactic', symptom: 'Difficulty Breathing' }, { category: 'Anaphylactic', symptom: 'Dizziness or Fainting' }], severity: 'Moderate' },
      ],
      past_surgeries: [{ name: 'Hip replacement', date: '12/01/2025' }],
      encounter_questionnaires: [],
      has_history_questionnaires: false,
      history_questionnaires: [{ name: 'Family History', completed_at: 'August 20, 2026 at 2:30 PM', narrative: 'Patient reports a family history of diabetes.' }],
      has_exams: true,
      has_ros: true,
      ros: [{ system: 'General', negative: '-', positive: 'Abnormal weight gain (since the last visit)' }],
      has_vitals: true,
      vitals: [{ measurement: 'Height', value: '68 in' }, { measurement: 'Weight', value: '187 lbs' }, { measurement: 'BMI', value: '28.4' }],
      out_of_range_values: '', vitals_notes: '',
      has_physical: true,
      physical: [
        { area: 'General Appearance', positive: true, term: 'generally unwell', note: 'tired, poor sleep' },
        { area: 'Neck', positive: false, term: 'tenderness of neck', note: '' },
      ],
      has_extraoral: true,
      extraoral_findings: [
        { finding: 'Atrophy (morphologic abnormality)', location: 'Left Eye', details: 'quantity: solitary; symmetry: unilateral; size: small (e.g., 0.5 cm); shape: round; borders: well demarcated' },
        { finding: 'Abscess (morphologic abnormality)', location: 'Right Temple Area', details: 'symmetry: bilateral' },
      ],
      has_intraoral: true,
      intraoral_findings: [{ finding: 'Abscess (morphologic abnormality)', location: 'Soft Palate', details: 'size: large (e.g., >2 cm)' }],
      /* Lo que sigue viene de Jira y no estaba en las notas de red.dev que vimos: apagado en el ejemplo, con sus campos. */
      dental_assessment: false, dental_assessment_date: '08/20/2026', dental_assessment_no_findings: false, dental_assessment_reviewed: false, dental_assessment_review_note: '',
      dental_assessment_findings: [{ finding: 'Deep caries', location: '#19/O, D', details: 'Extent: Deep', note: '' }],
      radiographic_exams: [], periodontal_exams: [],
      has_treatment_plan: false, has_treatment_cases: false,
      treatment_cases: [{ name: 'Restorative plan', case_type: 'Definitive / Rehabilitation', recommended: true, total: '$2,430.00', decision: 'Accepted', visits: [
        { visit_name: 'Visit 1', visit_cost: '$1,180.00', procedures: [{ code: 'D3330', description: 'Endodontic therapy, molar tooth', anatomic_area: '#19' }] },
      ] }],
      consent_presented: false, has_accepted_consents: false, accepted_consents: [{ consent_name: 'Informed Consent for Dental Treatment', plan_name: 'Restorative plan' }],
      has_procedures: false, procedures: [{ code: 'D2140', description: 'Amalgam – one surface, primary or permanent', location: '#32', status: 'completed' }],
      has_workflows: false, workflows: [{ workflow_name: 'Local anesthesia', narrative: 'Infiltration with 1.7 ml of 2% lidocaine.' }],
      has_prescriptions: true,
      prescriptions: [{ documents_sent: 'No', indications: '', medications: [{ drug: 'Clonazepam', strength: '500 mg', dose: '1.0 applications', frequency: 'as needed', duration: '7 days', dosage_form: 'buccal tablet' }] }],
      has_lab_orders: true,
      lab_orders: [{ laboratory: 'Olivos Laboratory', work_requested: 'Amalgam restoration model.', case: 'Restorative plan', special_instructions: 'Send the try-in before final polishing.', documents_sent: 'No', expected_return: '2026-09-30', lab_treatments: [{ description: 'Amalgam – one surface, primary or permanent', tooth: '32' }] }],
      has_referrals: false, referrals: [{ referral: 'Dr. Mark Bennett', specialties: 'Endodontics', notes: 'Please evaluate #19.', documents_sent: 'No', referral_procedures: [{ description: 'Endodontic therapy, molar tooth', tooth: '19' }] }],
      clinical_notes_html: '<p>Patient responsibilities were discussed including but not limited to daily care, use/misuse, regular maintenance appointments, and routine examination of underlying oral tissues.</p><p>The patient was discharged to return home in satisfactory condition.</p>',
      ...FIRMADO_PROVIDER,
      provider_signed_date: 'August 20, 2026',
      has_addenda: true,
      addenda: [{ author: 'Elena Martinez', created_at: 'August 21, 2026 at 8:40 AM', text: 'Patient called: the abscess drained and pain went down. Keep the follow-up visit.', signed_date: 'August 21, 2026' }],
    },
  },
  {
    id: 'periodontal-exam',
    categoria: 'Clinical records',
    nombre: 'Periodontal exam',
    cuando: 'Download from the patient documents once the periodontal exam is saved.',
    firma: 'The provider who did the exam.',
    origen: 'propuesta',
    completado: ['The whole layout: no PDF of this exam exists yet', 'Columns from the Periodontal chart (Miller class, PD, CAL, BOP)'],
    cambios: [
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-1122', 'CON-1418', 'CON-1428', 'CON-4115'],
    hoja: {
      tipo: 'Periodontal exam',
      titulo: '{{patient_name}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Date of birth', '{{patient_birth_date}}'], ['Patient ID', '{{patient_id}}'], ['Exam date', '{{exam_date}}'], ['Location', '{{location_name}}']] },
      secciones: [
        { titulo: 'Periodontal chart', bloques: [
          { tipo: 'tabla', lista: 'teeth', vacio: 'No teeth charted.', columnas: [
            { titulo: 'Tooth', valor: '{{tooth}}', ancho: '9%' }, { titulo: 'Mobility', valor: '{{mobility}}' },
            { titulo: 'Buccal PD', valor: '{{buccal_pd}}' }, { titulo: 'Buccal CAL', valor: '{{buccal_cal}}' }, { titulo: 'Buccal BOP', valor: '{{buccal_bop}}' },
            { titulo: 'Lingual PD', valor: '{{lingual_pd}}' }, { titulo: 'Lingual CAL', valor: '{{lingual_cal}}' }, { titulo: 'Lingual BOP', valor: '{{lingual_bop}}' },
          ] },
          { tipo: 'nota', texto: 'PD: probing depth and CAL: clinical attachment level, in mm (distal, mid, mesial). BOP: sites that bled on probing. Missing teeth are not charted.' },
        ] },
        { titulo: 'Findings', bloques: [{ tipo: 'tabla', lista: 'findings', vacio: 'No findings recorded.', columnas: [
          { titulo: 'Tooth', valor: '{{tooth}}', ancho: '9%' }, { titulo: 'Finding', valor: '{{finding}}', ancho: '36%' }, { titulo: 'Notes', valor: '{{notes}}' },
        ] }] },
        { titulo: 'Notes', bloques: [{ tipo: 'texto', texto: '{{exam_notes}}{{^exam_notes}}No notes.{{/exam_notes}}' }] },
      ],
      firmas: [PROVIDER],
      pie: 'Periodontal exam',
    },
    ejemplo: {
      exam_date: 'November 25, 2026',
      teeth: [
        { tooth: '2', mobility: 'Class I', buccal_pd: '4 3 5', buccal_cal: '5 3 6', buccal_bop: 'D, M', lingual_pd: '3 3 4', lingual_cal: '3 3 4', lingual_bop: '—' },
        { tooth: '3', mobility: '—', buccal_pd: '3 2 3', buccal_cal: '3 2 3', buccal_bop: '—', lingual_pd: '3 2 3', lingual_cal: '3 2 3', lingual_bop: '—' },
        { tooth: '14', mobility: '—', buccal_pd: '5 4 6', buccal_cal: '6 4 7', buccal_bop: 'D, Mid, M', lingual_pd: '4 3 4', lingual_cal: '4 3 4', lingual_bop: 'M' },
        { tooth: '19', mobility: 'Class II', buccal_pd: '6 5 6', buccal_cal: '7 6 7', buccal_bop: 'D, M', lingual_pd: '5 4 5', lingual_cal: '6 4 6', lingual_bop: 'D' },
        { tooth: '30', mobility: '—', buccal_pd: '3 2 3', buccal_cal: '3 2 3', buccal_bop: '—', lingual_pd: '2 2 3', lingual_cal: '2 2 3', lingual_bop: '—' },
      ],
      findings: [
        { tooth: '14', finding: 'Localized chronic periodontitis', notes: 'Bleeding on probing on three buccal sites.' },
        { tooth: '19', finding: 'Furcation involvement, grade II', notes: 'Re-evaluate after scaling and root planing.' },
      ],
      exam_notes: 'Recommend scaling and root planing in the upper left and lower left quadrants. Re-evaluation in 6 weeks.',
      ...FIRMADO_PROVIDER,
    },
  },
  {
    id: 'radiographic-exam',
    categoria: 'Clinical records',
    nombre: 'Radiographic exam',
    cuando: 'Download from the patient documents once the radiographic exam is saved.',
    firma: 'The provider who read the images.',
    origen: 'propuesta',
    completado: ['The whole layout: no PDF of this exam exists yet'],
    cambios: [
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-1649', 'CON-1657', 'CON-1658', 'CON-4115'],
    hoja: {
      tipo: 'Radiographic exam',
      titulo: '{{patient_name}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Date of birth', '{{patient_birth_date}}'], ['Patient ID', '{{patient_id}}'], ['Exam date', '{{exam_date}}'], ['Images', '{{image_count}}']] },
      secciones: [
        { titulo: 'Images', bloques: [{ tipo: 'imagenes', lista: 'images', imagen: '{{image_url}}', titulo: '{{name}}', detalle: '{{taken_date}} · Teeth {{teeth}}', vacio: 'No images in this exam.' }] },
        { titulo: 'Findings', bloques: [{ tipo: 'tabla', lista: 'findings', vacio: 'No findings recorded.', columnas: [
          { titulo: 'Tooth', valor: '{{tooth}}', ancho: '9%' }, { titulo: 'Finding', valor: '{{finding}}', ancho: '36%' }, { titulo: 'Notes', valor: '{{notes}}' },
        ] }] },
        { titulo: 'Notes', bloques: [{ tipo: 'texto', texto: '{{exam_notes}}{{^exam_notes}}No notes.{{/exam_notes}}' }] },
      ],
      firmas: [PROVIDER],
      pie: 'Radiographic exam',
    },
    ejemplo: {
      exam_date: 'November 25, 2026',
      image_count: '2',
      images: [
        { image_url: '{{assets_url}}/sample-panoramic.jpg', name: 'Panoramic', taken_date: 'November 25, 2026', teeth: 'All' },
        { image_url: '{{assets_url}}/sample-periapical.jpg', name: 'Periapical', taken_date: 'November 25, 2026', teeth: '18, 19, 20' },
      ],
      findings: [{ tooth: '19', finding: 'Periapical radiolucency', notes: 'Consistent with chronic apical periodontitis. Refer for endodontic evaluation.' }],
      exam_notes: '',
      ...FIRMADO_PROVIDER,
    },
  },
  {
    id: 'lab-order',
    categoria: 'Orders',
    nombre: 'Lab order',
    cuando: 'When the lab order changes to Requested; the document icon in the lab orders table, in the lab order and in Pending tasks.',
    firma: 'Not signed. It goes to the receiving laboratory.',
    origen: 'app',
    completado: ['Same data and order as the red.dev document; attachments also go as annexes, one page each'],
    cambios: [
      ['2026-11-28', 'Everything in the red.dev document, in its order: Lab Order ID, Patient Phone, Email and Expiration Date in the header; Patient Information, Receiving Laboratory, Provider Information, Dental Work Request, Teeth & Surface Specifications (the red.dev arches: Permanent, Primary or Mixed), Special Instructions and Documents Uploaded. New: has_teeth, special_instructions, has_documents, dentition = Mixed'],
      ['2026-11-27', 'Attachments as annexes, one page each (annex_label, name, file_type, is_image, file_url)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-2215', 'CON-2220', 'CON-2584', 'CON-2643', 'CON-4115'],
    hoja: {
      tipo: 'Lab order',
      titulo: '{{patient_name}}',
      /* El encabezado del PDF de red.dev: provider, Lab Order ID, teléfono del paciente, mail del provider y vencimiento. */
      encabezado: { nombre: '{{provider_name}}', datos: [['Lab Order ID', '{{lab_order_id}}'], ['Patient Phone', '{{patient_phone}}'], ['Email', '{{provider_email}}'], ['Expiration Date', '{{expiration_date}}']] },
      secciones: [
        { titulo: 'Patient Information', bloques: [{ tipo: 'campos', campos: [['Name', '{{patient_name}}'], ['Phone', '{{patient_phone}}'], ['Email', '{{patient_email}}'], ['Address', '{{patient_address}}']] }] },
        { titulo: 'Receiving Laboratory', bloques: [{ tipo: 'campos', campos: [['Name', '{{lab_name}}'], ['Phone', '{{lab_phone}}'], ['Email', '{{lab_email}}'], ['Address', '{{lab_address}}']] }] },
        { titulo: 'Provider Information', bloques: [{ tipo: 'campos', campos: [['Name', '{{provider_name}}'], ['Email', '{{provider_email}}']] }] },
        { titulo: 'Dental Work Request', bloques: [{ tipo: 'texto', texto: '{{work_request}}' }] },
        /* Como el PDF de red.dev: sin dientes, sin indicaciones o sin adjuntos, la sección no sale. */
        { titulo: 'Teeth & Surface Specifications', si: 'has_teeth', bloques: [{ tipo: 'boca', lista: 'teeth', denticion: '{{dentition}}' }] },
        { titulo: 'Special Instructions', si: 'special_instructions', bloques: [{ tipo: 'texto', texto: '{{special_instructions}}' }] },
        { titulo: 'Documents Uploaded', si: 'has_documents', bloques: [DOCUMENTOS] },
      ],
      anexos: 'attachments',
      pie: 'Lab order',
    },
    ejemplo: {
      lab_order_id: '019d699e-935f-7ee6-9945-46a1628442d0',
      expiration_date: 'December 9, 2026',
      lab_name: 'Olivos Laboratory', lab_phone: '+1 212 5550142', lab_email: 'orders@olivoslab.com', lab_address: '410 Park Ave, 3, New York, 10022, NY, US',
      work_request: 'Zirconia bridge, three units, shade B1.',
      dentition: 'Permanent',
      has_teeth: true,
      teeth: [{ tooth: '19', surfaces: '' }, { tooth: '20', surfaces: 'O' }, { tooth: '21', surfaces: 'M, D' }],
      special_instructions: 'Send the try-in before final glazing.',
      has_documents: true,
      attachments: [
        { annex_label: 'A', name: 'Shade_photo_19.jpg', file_type: 'Image', file_size: '185 KB', has_file: true, is_image: true, file_url: '{{assets_url}}/sample-periapical.jpg' },
      ],
    },
  },
  {
    id: 'prescription',
    categoria: 'Orders',
    nombre: 'Prescription',
    cuando: 'PDF icon of an Active prescription (Pending tasks, Clinical Mode, patient documents).',
    firma: 'The prescriber.',
    origen: 'app',
    completado: ['Directions sentence and the generic / controlled lines, from the red.dev PDF; the fields are the same as New prescription (CON-2230)'],
    cambios: [
      ['2026-11-28', 'Prescription ID back (eight characters, as red.dev), Valid From and Patient Information; header like red.dev. The app opens this template from the prescription (Clinical Mode, Pending tasks): it is now the same as the app'],
      ['2026-11-27', 'Medications without boxes, like the rest of the sections'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-2230', 'CON-2287', 'CON-3034', 'CON-2212', 'CON-2354', 'CON-4115'],
    hoja: {
      tipo: 'Prescription',
      titulo: '{{patient_name}}',
      /* El encabezado del PDF de red.dev: provider, Prescription ID, teléfono del paciente, mail del provider, Valid From y vencimiento. */
      encabezado: { nombre: '{{provider_name}}', datos: [['Prescription ID', '{{prescription_id}}'], ['Patient Phone', '{{patient_phone}}'], ['Email', '{{provider_email}}'], ['Valid From', '{{issued_date}}'], ['Expiration Date', '{{expiration_date}}']] },
      secciones: [
        /* Como el PDF de red.dev, más la fecha de nacimiento (identifica al paciente en la farmacia). */
        { titulo: 'Patient Information', bloques: [{ tipo: 'campos', campos: [['Name', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Phone', '{{patient_phone}}'], ['Email', '{{patient_email}}'], ['Address', '{{patient_address}}']] }] },
        { titulo: 'Medications', bloques: [{ tipo: 'tarjetas', lista: 'medications', titulo: '{{drug_name}} {{strength}} · {{dosage_form}}', campos: [
          ['Directions', '{{dose}} {{route}}, {{frequency}}, for {{duration}}'],
          ['Quantity to dispense', '{{quantity}}'], ['Refills', '{{refills}}'],
          ['Generic substitution', '{{generic_substitution}}'], ['Controlled substance', '{{controlled_substance}}'],
        ] }] },
        { titulo: 'Additional instructions', bloques: [{ tipo: 'texto', texto: '{{additional_indications}}{{^additional_indications}}No additional instructions.{{/additional_indications}}' }] },
      ],
      firmas: [{ rol: 'Prescriber', prefijo: 'provider' }],
      pie: 'Prescription',
    },
    ejemplo: {
      prescription_id: '019E8941', issued_date: 'November 25, 2026', expiration_date: 'May 25, 2027',
      medications: [
        { drug_name: 'Amoxicillin', strength: '500 mg', dosage_form: 'Capsule', dose: '1 capsule', route: 'oral', frequency: 'every 8 hours', duration: '7 days', quantity: '21', refills: '0', generic_substitution: 'Allowed', controlled_substance: 'No' },
        { drug_name: 'Ibuprofen', strength: '400 mg', dosage_form: 'Tablet', dose: '1 tablet', route: 'oral', frequency: 'every 6 hours', duration: '3 days', quantity: '12', refills: '0', generic_substitution: 'Allowed', controlled_substance: 'No' },
      ],
      additional_indications: 'Take after meals. Stop ibuprofen if stomach pain appears.',
      ...FIRMADO_PROVIDER,
    },
  },
  {
    id: 'referral',
    categoria: 'Orders',
    nombre: 'Referral',
    cuando: 'While the referral is Requested; the document icon in the referrals table, in the referral and in Pending tasks.',
    firma: 'The referring provider. It goes to the referred contact.',
    origen: 'propuesta',
    completado: ['Layout: there is no Referral PDF in red.dev to compare; built like the Lab order and Prescription ones', 'Fields from New Referral (CON-2322) and the provider type and specialty (CON-3128)', 'Findings and diagnoses of each procedure (CON-2616)', 'Attachments as annexes, one page each'],
    cambios: [
      ['2026-11-28', 'Sections in the order of the red.dev documents: Patient Information, Referred Provider (with phone, email and address), Provider Information, Procedures to refer, Referral note (only with text) and Documents Uploaded. The app opens this template from the referral'],
      ['2026-11-27', 'Findings and diagnoses of each procedure (CON-2616); attachments as annexes, one page each'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-2322', 'CON-3033', 'CON-3128', 'CON-2616', 'CON-2321', 'CON-2323', 'CON-4115'],
    hoja: {
      tipo: 'Referral',
      titulo: '{{patient_name}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Patient Phone', '{{patient_phone}}'], ['Email', '{{provider_email}}'], ['Created', '{{created_date}}'], ['ASAP', '{{asap}}'], ['Mandatory to continue treatment', '{{mandatory}}']] },
      secciones: [
        /* Las secciones de los documentos de red.dev (Lab order, Prescription): primero el paciente, después a quién
           se deriva y quién deriva. */
        { titulo: 'Patient Information', bloques: [{ tipo: 'campos', campos: [['Name', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Phone', '{{patient_phone}}'], ['Email', '{{patient_email}}'], ['Address', '{{patient_address}}']] }] },
        { titulo: 'Referred Provider', bloques: [{ tipo: 'campos', campos: [
          ['Name', '{{contact_name}}'], ['Provider type', '{{contact_type}}'], ['Specialty', '{{contact_specialty}}'],
          ['Phone', '{{contact_phone}}'], ['Email', '{{contact_email}}'], ['Address', '{{contact_address}}'],
        ] }] },
        { titulo: 'Provider Information', bloques: [{ tipo: 'campos', campos: [['Name', '{{provider_name}}'], ['Email', '{{provider_email}}']] }] },
        { titulo: 'Procedures to refer', bloques: [{ tipo: 'tabla', lista: 'procedures', vacio: 'No procedures selected.', columnas: COLS_PROCEDIMIENTO }] },
        { titulo: 'Referral note', si: 'referral_note', bloques: [{ tipo: 'texto', texto: '{{referral_note}}' }] },
        { titulo: 'Documents Uploaded', si: 'has_documents', bloques: [DOCUMENTOS] },
      ],
      firmas: [{ rol: 'Referring provider', prefijo: 'provider' }],
      anexos: 'attachments',
      pie: 'Referral',
    },
    ejemplo: {
      created_date: 'November 25, 2026', asap: 'Yes', mandatory: 'Yes',
      contact_name: 'Dr. Mark Bennett', contact_type: 'Dentist', contact_specialty: 'Endodontics',
      contact_phone: '+1 646 5550110', contact_email: 'mbennett@rootcare.com', contact_address: '120 W 57th St, 8, New York, 10019, NY, US',
      procedures: [{ code: 'D3330', description: 'Endodontic therapy, molar tooth', anatomic_area: '19', findings: [{ description: 'Periapical radiolucency' }], diagnoses: [{ code: 'K04.5', description: 'Chronic apical periodontitis' }] }],
      referral_note: 'Periapical radiolucency on #19. Please evaluate for root canal treatment before we place the crown.',
      has_documents: true,
      attachments: [
        { annex_label: 'A', name: 'Periapical_19.jpg', file_type: 'Image', file_size: '185 KB', has_file: true, is_image: true, file_url: '{{assets_url}}/sample-periapical.jpg' },
        { annex_label: 'B', name: 'Radiographic report.pdf', file_type: 'PDF', file_size: '412 KB', has_file: true, is_image: false, file_url: '' },
      ],
      ...FIRMADO_PROVIDER,
    },
  },
  {
    id: 'treatment-plan',
    categoria: 'Treatment & consent',
    nombre: 'Treatment plan',
    cuando: 'When the case is presented to the patient; download from the treatment plan and patient documents.',
    firma: 'Not signed. The patient accepts it with the treatment acceptance consent.',
    origen: 'propuesta',
    completado: ['The whole layout', 'Findings and diagnoses of each procedure (CON-2204)', 'Amounts and estimate disclaimer from Estimate details'],
    cambios: [
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Findings and diagnoses under each procedure (CON-2204); Area instead of Tooth; the same amounts as the acceptance consent (Fee, Insurance, Adjustment, Patient and the Estimate block)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-1634', 'CON-2036', 'CON-1598', 'CON-2204', 'CON-3710', 'CON-4115'],
    hoja: {
      tipo: 'Treatment plan',
      titulo: '{{case_name}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Patient', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Patient ID', '{{patient_id}}'], ['Status', '{{case_status}}'], ['Insurance', '{{insurance_name}}'], ['Presented', '{{presented_date}}']] },
      secciones: [
        { titulo: 'Procedures by visit', bloques: [{ tipo: 'grupos', lista: 'visits', titulo: '{{visit_name}}', tabla: {
          lista: 'procedures', vacio: 'No procedures.', columnas: [...COLS_PROCEDIMIENTO, ...COLS_IMPORTES],
          subtotal: { rotulo: '{{visit_name}} subtotal', valores: ['{{visit_fee}}', '{{visit_insurance_portion}}', '{{visit_insurance_adjustment}}', '{{visit_patient_portion}}'] },
        } }] },
        { titulo: 'Estimate', bloques: [IMPORTES] },
        { titulo: 'Notes', bloques: [{ tipo: 'texto', texto: '{{case_notes}}{{^case_notes}}No notes.{{/case_notes}}' }] },
      ],
      pie: 'Treatment plan',
    },
    ejemplo: {
      case_name: 'Restorative plan', presented_date: 'November 25, 2026', case_status: 'Presented', insurance_name: 'Delta Dental PPO',
      visits: [
        { visit_name: 'Visit 1', visit_fee: '$1,180.00', visit_insurance_portion: '$780.00', visit_insurance_adjustment: '$173.00', visit_patient_portion: '$227.00', procedures: [PROC_ENDODONCIA, PROC_PROFILAXIS] },
        { visit_name: 'Visit 2', visit_fee: '$1,250.00', visit_insurance_portion: '$850.00', visit_insurance_adjustment: '$187.50', visit_patient_portion: '$212.50', procedures: [PROC_CORONA] },
      ],
      ...TOTALES_CASO,
      case_notes: 'Root canal first; crown once the tooth is asymptomatic.',
    },
  },
  {
    id: 'procedure-consent',
    categoria: 'Treatment & consent',
    nombre: 'Procedure consent',
    cuando: 'When the consent is requested; View consent and Download PDF in the treatment plan.',
    firma: 'The patient (or legal guardian).',
    origen: 'app',
    cambios: [
      ['2026-11-29', 'Like red.dev: only the patient (or legal guardian) signs, and the four acknowledgments are a list, not checkboxes'],
      ['2026-11-28', 'Header like red.dev: the clinic on the left; on the right, who issues it in bold and one “Label: value” line per field (replaces the three-column summary)'],
      ['2026-11-27', 'Section titles in blue, without numbers or boxes'],
      ['2026-11-25', 'First version'],
    ],
    jira: ['CON-195', 'CON-4119', 'CON-4115'],
    hoja: {
      tipo: 'Informed consent',
      titulo: '{{consent_title}}',
      encabezado: { nombre: '{{provider_name}}', datos: [['Patient', '{{patient_name}}'], ['Date of birth', '{{patient_birth_date}}'], ['Patient ID', '{{patient_id}}'], ['Appointment', '{{appointment}}'], ['Procedure', '{{procedure_name}}'], ['Consent sent', '{{sent_date}}']] },
      secciones: [
        { titulo: 'Diagnosis', bloques: [{ tipo: 'texto', texto: '{{diagnosis}}' }] },
        { titulo: 'Clinical findings', bloques: [{ tipo: 'texto', texto: '{{clinical_findings}}' }] },
        { titulo: 'Nature of procedure', bloques: [{ tipo: 'texto', texto: '{{nature_of_procedure}}' }] },
        { titulo: 'Risk and complications', bloques: [{ tipo: 'lista', lista: 'risks', valor: '{{text}}', vacio: 'No content yet.' }] },
        { titulo: 'Patient acknowledgment', bloques: [{ tipo: 'libre', html: `<ul class="lista">${RECONOCIMIENTOS.map((r) => `<li>${r}</li>`).join('')}</ul>` }] },
      ],
      firmas: [PACIENTE],
      pie: 'Informed consent',
    },
    ejemplo: {
      consent_title: 'Tooth extraction consent', sent_date: '09/23/2026 — 10:30 AM', appointment: '10/15/2026 · 9:00 AM', procedure_name: 'D7140 · Extraction, erupted tooth',
      diagnosis: 'Non-restorable tooth with recurrent infection.',
      clinical_findings: 'Extensive decay affecting tooth structure and surrounding tissue.',
      nature_of_procedure: 'Removal of the tooth under local anesthesia. The socket is cleaned and, if needed, closed with stitches.',
      risks: [{ text: 'Pain, swelling and bruising for a few days.' }, { text: 'Bleeding after the procedure.' }, { text: 'Dry socket.' }, { text: 'Numbness of the lip, chin or tongue, usually temporary.' }],
      ...FIRMADO_PACIENTE, ...FIRMADO_PROVIDER,
    },
  },
  consentimientoCaso('acceptance'),
  consentimientoCaso('refusal'),
]

export const CATEGORIAS = [...new Set(PDFS.map((p) => p.categoria))]

/** El HTML de la plantilla, con sus {{variables}} y {{#listas}}: lo que se le entrega al backend. */
export const htmlDe = (p: Pdf) => armarHoja(p.hoja)
/** Datos de ejemplo completos (comunes + del documento). Las imágenes de ejemplo cuelgan de `assets`: la carpeta
    public/pdfs/ donde se publique. */
export function ejemploDe(p: Pdf, assets: string): Datos {
  const poner = (v: Datos[string]): Datos[string] =>
    typeof v === 'string' ? v.replace('{{assets_url}}', assets) : Array.isArray(v) ? v.map((d) => Object.fromEntries(Object.entries(d).map(([k, x]) => [k, poner(x)]))) : v
  return Object.fromEntries(Object.entries({ ...COMUNES, ...p.ejemplo }).map(([k, v]) => [k, poner(v)]))
}
/** Si lleva firmas: la vista previa deja ver la hoja firmada o sin firmar. */
export const llevaFirmas = (p: Pdf) => !!p.hoja.firmas?.length
/** Los datos de ejemplo sin firmar: las fechas e imágenes de firma vacías. */
export function sinFirmas(datos: Datos): Datos {
  return Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, /_signed_date$|_signature_image$|_signature_hash$/.test(k) ? '' : k === 'has_addenda' ? false : v]))
}
