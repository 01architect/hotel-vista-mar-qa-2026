import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as authService from '../services/authService.js'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [enlaceDemo, setEnlaceDemo] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const resultado = await authService.solicitarRecuperacion(email)
      setEnviado(true)
      // En un sistema real, este enlace llegaría por correo electrónico.
      // Aquí se muestra en pantalla únicamente con fines académicos/demo.
      if (resultado.token) {
        setEnlaceDemo(`/restablecer-password/${resultado.token}`)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Recuperar contraseña</h1>
        <p className="auth-subtitle">Te enviaremos un enlace para restablecer tu contraseña.</p>

        {error && <div className="alert alert-error">{error}</div>}

        {!enviado ? (
          <form onSubmit={handleSubmit}>
            <label>Correo electrónico</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button className="btn btn-primary btn-block" type="submit" disabled={cargando}>
              {cargando ? 'Enviando...' : 'Enviar enlace de recuperación'}
            </button>
          </form>
        ) : (
          <div>
            <div className="alert alert-exito">
              Si el correo está registrado, se ha enviado un enlace de recuperación.
            </div>
            {enlaceDemo && (
              <div className="demo-hint">
                <strong>Modo demo (sin servidor de correo):</strong>
                <p>Usa este enlace para continuar la simulación:</p>
                <Link to={enlaceDemo}>{enlaceDemo}</Link>
              </div>
            )}
          </div>
        )}

        <p className="auth-footer">
          <Link to="/login">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  )
}
