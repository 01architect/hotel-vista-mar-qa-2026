import React, { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const sesion = authService.obtenerSesion()
    setUsuario(sesion)
    setCargando(false)
  }, [])

  async function login(email, password) {
    const usuarioLogueado = await authService.login(email, password)
    setUsuario(usuarioLogueado)
    return usuarioLogueado
  }

  function logout() {
    authService.cerrarSesion()
    setUsuario(null)
  }

  async function actualizarUsuarioActual(cambios) {
    const actualizado = await authService.actualizarPerfil(usuario.id, cambios)
    setUsuario(actualizado)
    return actualizado
  }

  const value = {
    usuario,
    cargando,
    login,
    logout,
    actualizarUsuarioActual,
    estaAutenticado: Boolean(usuario),
    esAdmin: usuario?.rol === 'admin',
    esRecepcionista: usuario?.rol === 'recepcionista' || usuario?.rol === 'admin',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
