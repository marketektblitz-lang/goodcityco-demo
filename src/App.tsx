import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './pub/Layout'
import { Home, Services, ServiceDetail, Work, WorkDetail, Team, Careers, Contact, Privacy } from './pub/pages'
import { ToastHost } from './components/ui'
import Login from './bo/Login'
import AppLayout from './bo/AppLayout'
import Dashboard from './bo/Dashboard'
import Pipeline from './bo/Pipeline'
import Projects from './bo/Projects'
import ProjectDetail from './bo/ProjectDetail'
import Calendar from './bo/Calendar'
import Time from './bo/Time'
import Estimates from './bo/Estimates'
import Invoices, { InvoiceDetail } from './bo/Invoices'
import Housing from './bo/Housing'
import Contacts, { ContactDetail } from './bo/Contacts'
import Reports from './bo/Reports'
import StaffPage from './bo/Team'
import Settings from './bo/Settings'
import { Portal } from './pub/Portal'
import { Pay } from './pub/Pay'

export default function App() {
  return (
    <ToastHost>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="services" element={<Services />} />
            <Route path="services/:slug" element={<ServiceDetail />} />
            <Route path="work" element={<Work />} />
            <Route path="work/:id" element={<WorkDetail />} />
            <Route path="team" element={<Team />} />
            <Route path="careers" element={<Careers />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
          </Route>
          <Route path="login" element={<Login />} />
          <Route path="portal/:id" element={<Portal />} />
          <Route path="pay/:id" element={<Pay />} />
          <Route path="app" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="time" element={<Time />} />
            <Route path="estimates" element={<Estimates />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="invoices/:id" element={<InvoiceDetail />} />
            <Route path="housing" element={<Housing />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="contacts/:id" element={<ContactDetail />} />
            <Route path="reports" element={<Reports />} />
            <Route path="team" element={<StaffPage />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </ToastHost>
  )
}
