import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as authService from '../services/authService.js'

export default function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirmar) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setCargando(true)
    try {
      await authService.restablecerPassword(token, password)
      navigate('/login', { state: { mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' } })
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Restablecer contraseña</h1>
        <p className="auth-subtitle">Elige una nueva contraseña para tu cuenta.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <label>Nueva contraseña</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <small className="hint">Mínimo 8 caracteres, una mayúscula y un número.</small>

        <label>Confirmar nueva contraseña</label>
        <input type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />

        <button className="btn btn-primary btn-block" type="submit" disabled={cargando}>
          {cargando ? 'Guardando...' : 'Restablecer contraseña'}
        </button>

        <p className="auth-footer">
          <Link to="/login">Volver a iniciar sesión</Link>
        </p>
      </form>
    </div>
  )
}
