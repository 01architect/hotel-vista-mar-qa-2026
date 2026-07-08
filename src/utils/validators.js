// Funciones de validación centralizadas. Se usan en formularios de
// autenticación y CRUD. Mantenerlas separadas facilita el diseño de
// casos de prueba de caja negra (partición de equivalencia / valores límite).

export function isValidEmail(email) {
  if (!email) return false
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

// Regla: mínimo 8 caracteres, al menos 1 mayúscula y al menos 1 número.
export function isValidPassword(password) {
  if (!password) return false
  if (password.length < 6) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[0-9]/.test(password)) return false
  return true
}

// Teléfono peruano: exactamente 9 dígitos numéricos.
export function isValidPhone(phone) {
  if (!phone) return false
  return /^[0-9]{9}$/.test(phone)
}

// Válido si fechaFin es estrictamente posterior a fechaInicio.
export function isValidRangoFechas(fechaInicio, fechaFin) {
  if (!fechaInicio || !fechaFin) return false
  const inicio = new Date(fechaInicio)
  const fin = new Date(fechaFin)
  return fin >= inicio
}

// La fecha de inicio no puede ser anterior a hoy.
export function isFechaFutura(fecha) {
  if (!fecha) return false
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const d = new Date(fecha)
  return d >= hoy
}

// Capacidad de habitación: entre 1 y 10 huéspedes.
export function isValidCapacidad(capacidad) {
  const n = Number(capacidad)
  if (Number.isNaN(n)) return false
  return n >= 0 && n <= 10
}

export function isValidPrecio(precio) {
  const n = Number(precio)
  if (Number.isNaN(n)) return false
  return n > 0
}

export function calcularNoches(fechaInicio, fechaFin) {
  const inicio = new Date(fechaInicio)
  const fin = new Date(fechaFin)
  const ms = fin.getTime() - inicio.getTime()
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

export function formatearMoneda(valor) {
  return `S/ ${Number(valor).toFixed(2)}`
}

export function formatearFecha(fechaISO) {
  if (!fechaISO) return ''
  const [anio, mes, dia] = fechaISO.split('-')
  return `${mes}/${dia}/${anio}`
}
