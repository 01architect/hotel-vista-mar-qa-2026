import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function LoginPage() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Completa correo y contraseña.')
      return
    }
    setCargando(true)
    try {
      await login(email, password)
      showToast('Bienvenido de nuevo.', 'exito')
      const destino = location.state?.from?.pathname || '/dashboard'
      navigate(destino, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>🏨 Hotel Vista Mar</h1>
        <p className="auth-subtitle">Ingresa a tu cuenta para gestionar reservas</p>

        {error && <div className="alert alert-error">{error}</div>}

        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tucorreo@ejemplo.com"
          autoComplete="username"
        />

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
        />

        <div className="auth-links">
          <Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link>
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        <p className="auth-footer">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>

        <div className="demo-hint">
          <strong>Cuentas de prueba:</strong>
          <div>admin@hotelvistamar.com / Admin123</div>
          <div>recepcion@hotelvistamar.com / Recep123</div>
          <div>cliente@correo.com / Cliente123</div>
        </div>
      </form>
    </div>
  )
}
