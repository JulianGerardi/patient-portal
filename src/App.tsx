import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { PortalProvider } from '@/data/store'
import { PortalShell } from '@/components/layout/PortalShell'
import { TituloPagina } from '@/lib/titulo'
import Login from '@/pages/auth/Login'
import { ForgotPassword, SelectPatient, SignUp } from '@/pages/auth/flujos'
import Appointments from './pages/Appointments'
import More from './pages/More'
import PatientInfo from './pages/PatientInfo'
import MedicalHistory from './pages/MedicalHistory'
import Overview from '@/pages/Overview'
import Documents from '@/pages/Documents'
import DocumentDetail from '@/pages/DocumentDetail'
import Questionnaires from '@/pages/Questionnaires'
import Notifications from '@/pages/Notifications'
import LinkExpired from '@/pages/LinkExpired'
import { TreatmentDetail, TreatmentsList } from '@/pages/Treatments'

/* Con VITE_HASH_ROUTER=1 las rutas van con # (para publicarlo como página estática). */
const Router = import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter

export default function App() {
  return (
    <PortalProvider>
      <Router>
        <TituloPagina />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/select-patient" element={<SelectPatient />} />
          <Route path="/appointment-link-expired" element={<LinkExpired />} />
          <Route element={<PortalShell />}>
            <Route index element={<Overview />} />
            <Route path="documents" element={<Documents />} />
            <Route path="documents/:id" element={<DocumentDetail />} />
            <Route path="questionnaires" element={<Questionnaires />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="more" element={<More />} />
            <Route path="more/patient" element={<PatientInfo />} />
            <Route path="more/history/:categoria" element={<MedicalHistory />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="treatments" element={<TreatmentsList />} />
            <Route path="treatments/:id" element={<TreatmentDetail />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <Toaster />
    </PortalProvider>
  )
}
