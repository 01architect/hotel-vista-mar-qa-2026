import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as authService from '../services/authService.js'
import { useToast } from '../context/ToastContext.jsx'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', telefono: '', password: '', confirmar: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function actualizar(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmar) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setCargando(true)
    try {
      await authService.registrar(form)
      showToast('Cuenta creada correctamente. Ahora puedes iniciar sesión.', 'exito')
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Crear cuenta</h1>
        <p className="auth-subtitle">Regístrate para reservar tu habitación</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-row">
          <div>
            <label>Nombre</label>
            <input value={form.nombre} onChange={(e) => actualizar('nombre', e.target.value)} />
          </div>
          <div>
            <label>Apellido</label>
            <input value={form.apellido} onChange={(e) => actualizar('apellido', e.target.value)} />
          </div>
        </div>

        <label>Correo electrónico</label>
        <input type="email" value={form.email} onChange={(e) => actualizar('email', e.target.value)} />

        <label>Teléfono (9 dígitos)</label>
        <input value={form.telefono} onChange={(e) => actualizar('telefono', e.target.value)} />

        <label>Contraseña</label>
        <input type="password" value={form.password} onChange={(e) => actualizar('password', e.target.value)} />
        <small className="hint">Mínimo 8 caracteres, una mayúscula y un número.</small>

        <label>Confirmar contraseña</label>
        <input type="password" value={form.confirmar} onChange={(e) => actualizar('confirmar', e.target.value)} />

        <button className="btn btn-primary btn-block" type="submit" disabled={cargando}>
          {cargando ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </div>
  )
}
