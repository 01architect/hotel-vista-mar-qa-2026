import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppLayout from './components/AppLayout.jsx'

import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import RoomsPage from './pages/RoomsPage.jsx'
import ReservationsPage from './pages/ReservationsPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import ClientsPage from './pages/ClientsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function ConLayout({ children, rolesPermitidos }) {
  return (
    <ProtectedRoute rolesPermitidos={rolesPermitidos}>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route path="/recuperar-password" element={<ForgotPasswordPage />} />
      <Route path="/restablecer-password/:token" element={<ResetPasswordPage />} />

      <Route path="/dashboard" element={<ConLayout><DashboardPage /></ConLayout>} />
      <Route path="/habitaciones" element={<ConLayout><RoomsPage /></ConLayout>} />
      <Route path="/reservas" element={<ConLayout><ReservationsPage /></ConLayout>} />
      <Route path="/servicios" element={<ConLayout><ServicesPage /></ConLayout>} />
      <Route
        path="/clientes"
        element={<ConLayout><ClientsPage /></ConLayout>}
      />
      <Route path="/perfil" element={<ConLayout><ProfilePage /></ConLayout>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
