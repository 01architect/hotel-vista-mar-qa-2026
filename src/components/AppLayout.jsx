import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const ENLACES = [
  { to: '/dashboard', label: 'Panel', roles: ['admin', 'recepcionista', 'cliente'] },
  { to: '/habitaciones', label: 'Habitaciones', roles: ['admin', 'recepcionista', 'cliente'] },
  { to: '/reservas', label: 'Reservas', roles: ['admin', 'recepcionista', 'cliente'] },
  { to: '/servicios', label: 'Servicios', roles: ['admin', 'recepcionista', 'cliente'] },
  { to: '/clientes', label: 'Clientes', roles: ['admin', 'recepcionista'] },
]

export default function AppLayout({ children }) {
  const { usuario, logout, esAdmin } = useAuth()
  const navigate = useNavigate()
  const [menuAbierto, setMenuAbierto] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const enlacesVisibles = ENLACES.filter((e) => e.roles.includes(usuario?.rol))

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-left">
          <button className="hamburger" onClick={() => setMenuAbierto((v) => !v)} aria-label="Menú">☰</button>
          <span className="brand">🏨 Hotel Vista Mar</span>
        </div>
        <div className="app-header-right">
          <span className="user-chip">
            {usuario?.nombre} {usuario?.apellido}
            <small>{esAdmin ? 'Administrador' : usuario?.rol}</small>
          </span>
          <NavLink to="/perfil" className="btn btn-ghost">Mi perfil</NavLink>
          <button className="btn btn-secondary" onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </header>
      <div className="app-body">
        <nav className={`app-sidebar ${menuAbierto ? 'open' : ''}`}>
          {enlacesVisibles.map((enlace) => (
            <NavLink
              key={enlace.to}
              to={enlace.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuAbierto(false)}
            >
              {enlace.label}
            </NavLink>
          ))}
        </nav>
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
