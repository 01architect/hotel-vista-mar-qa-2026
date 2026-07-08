import { DB_KEYS, ApiError, delay, uid, readTable, writeTable } from './api.js'
import { isValidEmail, isValidPassword } from '../utils/validators.js'

// Simula un backend de autenticación completo: login, registro,
// recuperación de contraseña con token temporal, y sesión persistida.

export async function login(email, password) {
  await delay(400)
  const usuarios = readTable(DB_KEYS.usuarios)
  const usuario = usuarios.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
  if (!usuario) throw new ApiError('El correo o la contraseña son incorrectos.', 401)
  if (usuario.password !== password) throw new ApiError('El correo o la contraseña son incorrectos.', 401)

  const sesion = { userId: usuario.id, token: uid('tok'), creadoEn: new Date().toISOString() }
  localStorage.setItem(DB_KEYS.sesion, JSON.stringify(sesion))
  const { password: _p, ...usuarioSeguro } = usuario
  return usuarioSeguro
}

export async function registrar({ nombre, apellido, email, telefono, password }) {
  await delay(400)
  if (!nombre || !apellido) throw new ApiError('Nombre y apellido son obligatorios.', 400)
  if (!isValidEmail(email)) throw new ApiError('El correo electrónico no tiene un formato válido.', 400)
  if (!isValidPassword(password)) {
    throw new ApiError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.', 400)
  }
  const usuarios = readTable(DB_KEYS.usuarios)
  const existe = usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())
  if (existe) throw new ApiError('Ya existe una cuenta registrada con ese correo.', 409)

  const nuevo = {
    id: uid('u'),
    nombre,
    apellido,
    email,
    telefono: telefono || '',
    password,
    rol: 'cliente',
    creadoEn: new Date().toISOString(),
  }
  usuarios.push(nuevo)
  writeTable(DB_KEYS.usuarios, usuarios)
  const { password: _p, ...usuarioSeguro } = nuevo
  return usuarioSeguro
}

// Solicita recuperación: genera un token temporal (válido 15 minutos)
// En un sistema real esto se enviaría por correo; aquí se devuelve
// directamente para que el flujo se pueda probar sin servidor de correo.
export async function solicitarRecuperacion(email) {
  await delay(400)
  const usuarios = readTable(DB_KEYS.usuarios)
  const usuario = usuarios.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
  if (!usuario) {
    // No revelamos si el correo existe o no (buena práctica de seguridad).
    return { enviado: true }
  }
  const tokens = readTable(DB_KEYS.resetTokens)
  const token = uid('rst')
  const expiraEn = Date.now() + 15 * 60 * 1000 // 15 minutos
  const nuevosTokens = tokens.filter((t) => t.userId !== usuario.id)
  nuevosTokens.push({ token, userId: usuario.id, expiraEn })
  writeTable(DB_KEYS.resetTokens, nuevosTokens)
  return { enviado: true, token } // se devuelve el token solo para fines de la demo académica
}

export async function restablecerPassword(token, nuevaPassword) {
  await delay(400)
  if (!isValidPassword(nuevaPassword)) {
    throw new ApiError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.', 400)
  }
  const tokens = readTable(DB_KEYS.resetTokens)
  const registro = tokens.find((t) => t.token === token)
  if (!registro) throw new ApiError('El enlace de recuperación no es válido.', 400)

  const usuarios = readTable(DB_KEYS.usuarios)
  const idx = usuarios.findIndex((u) => u.id === registro.userId)
  if (idx === -1) throw new ApiError('Usuario no encontrado.', 404)
  usuarios[idx].password = nuevaPassword
  writeTable(DB_KEYS.usuarios, usuarios)

  const tokensRestantes = tokens.filter((t) => t.token !== token)
  writeTable(DB_KEYS.resetTokens, tokensRestantes)
  return true
}

export function obtenerSesion() {
  const sesion = JSON.parse(localStorage.getItem(DB_KEYS.sesion) || 'null')
  if (!sesion) return null
  const usuarios = readTable(DB_KEYS.usuarios)
  const usuario = usuarios.find((u) => u.id === sesion.userId)
  if (!usuario) return null
  const { password: _p, ...usuarioSeguro } = usuario
  return usuarioSeguro
}

export function cerrarSesion() {
  localStorage.removeItem(DB_KEYS.sesion)
}

export async function actualizarPerfil(userId, cambios) {
  await delay(300)
  const usuarios = readTable(DB_KEYS.usuarios)
  const idx = usuarios.findIndex((u) => u.id === userId)
  if (idx === -1) throw new ApiError('Usuario no encontrado.', 404)
  usuarios[idx] = { ...usuarios[idx], ...cambios }
  writeTable(DB_KEYS.usuarios, usuarios)
  const { password: _p, ...usuarioSeguro } = usuarios[idx]
  return usuarioSeguro
}
