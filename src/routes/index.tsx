import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'
import RoomsPage from '../pages/RoomsPage'
import GuestsPage from '../pages/GuestsPage'
import StaffPage from '../pages/StaffPage'
import RolesPage from '../pages/RolesPage'
import ReservationsPage from '../pages/ReservationsPage'
import ServicesPage from '../pages/ServicesPage'
import ReportsPage from '../pages/ReportsPage'
import CajaPage from '../pages/CajaPage'
import BillingPage from '../pages/BillingPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProtectedRoute from '../auth/ProtectedRoute'
import Layout from '../components/layout/Layout'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/guests" element={<GuestsPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/staff" element={<StaffPage />} />
          <Route path="/roles" element={<RolesPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/cash" element={<CajaPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}