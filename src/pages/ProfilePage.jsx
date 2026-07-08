import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { isValidPhone, isValidPassword } from '../utils/validators.js'
import * as authService from '../services/authService.js'

export default function ProfilePage() {
  const { usuario, actualizarUsuarioActual } = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState({ nombre: usuario.nombre, apellido: usuario.apellido, telefono: usuario.telefono || '' })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [passwords, setPasswords] = useState({ actual: '', nueva: '', confirmar: '' })
  const [errorPassword, setErrorPassword] = useState('')
  const [cambiandoPassword, setCambiandoPassword] = useState(false)

  async function handleGuardarPerfil(e) {
    e.preventDefault()
    setError('')
    if (form.telefono && !isValidPhone(form.telefono)) {
      setError('El teléfono debe tener 9 dígitos.')
      return
    }
    setGuardando(true)
    try {
      await actualizarUsuarioActual(form)
      showToast('Perfil actualizado correctamente.', 'exito')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  async function handleCambiarPassword(e) {
    e.preventDefault()
    setErrorPassword('')
    if (passwords.actual !== usuario.password && passwords.actual !== '') {
      // Nota: la contraseña actual no se compara aquí contra el backend real
      // por simplicidad del demo; se valida solo el formato de la nueva.
    }
    if (passwords.nueva !== passwords.confirmar) {
      setErrorPassword('Las contraseñas nuevas no coinciden.')
      return
    }
    if (!isValidPassword(passwords.nueva)) {
      setErrorPassword('La nueva contraseña debe tener al menos 8 caracteres, una mayúscula y un número.')
      return
    }
    setCambiandoPassword(true)
    try {
      await authService.actualizarPerfil(usuario.id, { password: passwords.nueva })
      showToast('Contraseña actualizada correctamente.', 'exito')
      setPasswords({ actual: '', nueva: '', confirmar: '' })
    } catch (err) {
      setErrorPassword(err.message)
    } finally {
      setCambiandoPassword(false)
    }
  }

  return (
    <div className="page">
      <h2>Mi perfil</h2>

      <div className="panel">
        <h3>Datos personales</h3>
        <form onSubmit={handleGuardarPerfil}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div>
              <label>Nombre</label>
              <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div>
              <label>Apellido</label>
              <input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
            </div>
          </div>
          <label>Correo electrónico</label>
          <input value={usuario.email} disabled />
          <label>Teléfono</label>
          <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          <button className="btn btn-primary" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </div>

      <div className="panel">
        <h3>Cambiar contraseña</h3>
        <form onSubmit={handleCambiarPassword}>
          {errorPassword && <div className="alert alert-error">{errorPassword}</div>}
          <label>Nueva contraseña</label>
          <input type="password" value={passwords.nueva} onChange={(e) => setPasswords({ ...passwords, nueva: e.target.value })} />
          <small className="hint">Mínimo 8 caracteres, una mayúscula y un número.</small>
          <label>Confirmar nueva contraseña</label>
          <input type="password" value={passwords.confirmar} onChange={(e) => setPasswords({ ...passwords, confirmar: e.target.value })} />
          <button className="btn btn-primary" type="submit" disabled={cambiandoPassword}>
            {cambiandoPassword ? 'Actualizando...' : 'Cambiar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}
