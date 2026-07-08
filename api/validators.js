// Mismas reglas de negocio que src/utils/validators.js del frontend,
// reescritas para Node (CommonJS) y usadas por la API REST.

function isValidEmail(email) {
  if (!email) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isValidPassword(password) {
  if (!password) return false
  if (password.length < 6) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[0-9]/.test(password)) return false
  return true
}

function isValidPhone(phone) {
  if (!phone) return false
  return /^[0-9]{9}$/.test(phone)
}

function isValidRangoFechas(fechaInicio, fechaFin) {
  if (!fechaInicio || !fechaFin) return false
  return new Date(fechaFin) >= new Date(fechaInicio)
}

function isFechaFutura(fecha) {
  if (!fecha) return false
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  return new Date(fecha) >= hoy
}

function isValidCapacidad(capacidad) {
  const n = Number(capacidad)
  if (Number.isNaN(n)) return false
  return n >= 0 && n <= 10
}

function isValidPrecio(precio) {
  const n = Number(precio)
  if (Number.isNaN(n)) return false
  return n > 0
}

function calcularNoches(fechaInicio, fechaFin) {
  const ms = new Date(fechaFin).getTime() - new Date(fechaInicio).getTime()
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

module.exports = {
  isValidEmail, isValidPassword, isValidPhone, isValidRangoFechas,
  isFechaFutura, isValidCapacidad, isValidPrecio, calcularNoches,
}
