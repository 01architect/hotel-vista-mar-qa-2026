import { DB_KEYS, readTable, writeTable, delay, ApiError } from './api.js'
import { isValidEmail, isValidPhone } from '../utils/validators.js'

// Los "clientes" son usuarios con rol 'cliente'. Se gestionan desde
// este servicio para separar la responsabilidad de administración
// de clientes (usada por recepción/admin) de la autenticación.

export async function listarClientes() {
  await delay()
  return readTable(DB_KEYS.usuarios)
    .filter((u) => u.rol === 'cliente')
    .map(({ password, ...resto }) => resto)
}

export async function obtenerCliente(id) {
  await delay()
  const usuario = readTable(DB_KEYS.usuarios).find((u) => u.id === id && u.rol === 'cliente')
  if (!usuario) throw new ApiError('Cliente no encontrado.', 404)
  const { password, ...resto } = usuario
  return resto
}

export async function crearCliente({ nombre, apellido, email, telefono }) {
  await delay()
  if (!nombre || !apellido) throw new ApiError('Nombre y apellido son obligatorios.', 400)
  if (!isValidEmail(email)) throw new ApiError('El correo electrónico no tiene un formato válido.', 400)
  if (telefono && !isValidPhone(telefono)) throw new ApiError('El teléfono debe tener 9 dígitos.', 400)

  const usuarios = readTable(DB_KEYS.usuarios)
  if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError('Ya existe un usuario registrado con ese correo.', 409)
  }
  const nuevo = {
    id: `u-${Date.now().toString(36)}`,
    nombre,
    apellido,
    email,
    telefono: telefono || '',
    password: 'Temporal123',
    rol: 'cliente',
    creadoEn: new Date().toISOString(),
  }
  usuarios.push(nuevo)
  writeTable(DB_KEYS.usuarios, usuarios)
  const { password, ...resto } = nuevo
  return resto
}

export async function actualizarCliente(id, cambios) {
  await delay()
  if (cambios.email && !isValidEmail(cambios.email)) {
    throw new ApiError('El correo electrónico no tiene un formato válido.', 400)
  }
  if (cambios.telefono && !isValidPhone(cambios.telefono)) {
    throw new ApiError('El teléfono debe tener 9 dígitos.', 400)
  }
  const usuarios = readTable(DB_KEYS.usuarios)
  const idx = usuarios.findIndex((u) => u.id === id)
  if (idx === -1) throw new ApiError('Cliente no encontrado.', 404)
  usuarios[idx] = { ...usuarios[idx], ...cambios }
  writeTable(DB_KEYS.usuarios, usuarios)
  const { password, ...resto } = usuarios[idx]
  return resto
}

export async function eliminarCliente(id) {
  await delay()
  const usuarios = readTable(DB_KEYS.usuarios)
  writeTable(DB_KEYS.usuarios, usuarios.filter((u) => u.id !== id))
  return true
}
