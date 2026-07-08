import { DB_KEYS, readTable, writeTable, delay, uid, ApiError } from './api.js'
import { isValidRangoFechas, isFechaFutura, calcularNoches } from '../utils/validators.js'

// Verifica si una habitación está libre en el rango de fechas solicitado,
// comparando contra las reservas activas (no canceladas) existentes.
function habitacionDisponibleEnRango(habitacionId, fechaInicio, fechaFin, reservaIdExcluir = null) {
  const reservas = readTable(DB_KEYS.reservas)
  const nuevoInicio = new Date(fechaInicio)
  const nuevoFin = new Date(fechaFin)

  return !reservas.some((r) => {
    if (r.id === reservaIdExcluir) return false
    if (r.habitacionId !== habitacionId) return false
    if (r.estado === 'cancelada') return false
    const existenteInicio = new Date(r.fechaInicio)
    const existenteFin = new Date(r.fechaFin)
    // Se solapan si el inicio de una es anterior al fin de la otra y viceversa.
    return nuevoInicio <= existenteFin && existenteInicio <= nuevoFin
  })
}

function calcularTotal({ habitacionPrecio, fechaInicio, fechaFin, serviciosSeleccionados }) {
  const noches = calcularNoches(fechaInicio, fechaFin)
  const totalHabitacion = noches * habitacionPrecio
  const totalServicios = serviciosSeleccionados.reduce((acc, s) => acc + s.precio, 0)
  return totalHabitacion
}

export async function listarReservas() {
  await delay()
  return readTable(DB_KEYS.reservas)
}

export async function listarReservasDeCliente(clienteId) {
  await delay()
  return readTable(DB_KEYS.reservas).filter((r) => r.clienteId === clienteId)
}

export async function obtenerReserva(id) {
  await delay()
  const reserva = readTable(DB_KEYS.reservas).find((r) => r.id === id)
  if (!reserva) throw new ApiError('Reserva no encontrada.', 404)
  return reserva
}

export async function crearReserva({ clienteId, habitacionId, fechaInicio, fechaFin, huespedes, servicios }) {
  await delay(450)
  if (!clienteId || !habitacionId) throw new ApiError('Cliente y habitación son obligatorios.', 400)
  if (!isValidRangoFechas(fechaInicio, fechaFin)) {
    throw new ApiError('La fecha de salida debe ser posterior a la fecha de entrada.', 400)
  }
  if (!isFechaFutura(fechaInicio)) {
    throw new ApiError('La fecha de entrada no puede ser anterior a hoy.', 400)
  }

  const habitaciones = readTable(DB_KEYS.habitaciones)
  const habitacion = habitaciones.find((h) => h.id === habitacionId)
  if (!habitacion) throw new ApiError('Habitación no encontrada.', 404)
  if (habitacion.estado === 'mantenimiento') {
    throw new ApiError('La habitación está en mantenimiento y no puede reservarse.', 409)
  }
  if (Number(huespedes) > habitacion.capacidad) {
    throw new ApiError(`La habitación admite un máximo de ${habitacion.capacidad} huéspedes.`, 400)
  }
  if (!habitacionDisponibleEnRango(habitacionId, fechaInicio, fechaFin)) {
    throw new ApiError('La habitación ya está reservada en esas fechas.', 409)
  }

  const todosServicios = readTable(DB_KEYS.servicios)
  const serviciosSeleccionados = todosServicios.filter((s) => (servicios || []).includes(s.id))
  const total = calcularTotal({
    habitacionPrecio: habitacion.precio,
    fechaInicio,
    fechaFin,
    serviciosSeleccionados,
  })

  const reservas = readTable(DB_KEYS.reservas)
  const nueva = {
    id: uid('r'),
    clienteId,
    habitacionId,
    fechaInicio,
    fechaFin,
    huespedes: Number(huespedes),
    servicios: servicios || [],
    estado: 'pendiente',
    total,
    creadoEn: new Date().toISOString(),
  }
  reservas.push(nueva)
  writeTable(DB_KEYS.reservas, reservas)

  // La habitación pasa a "ocupada" solo cuando la reserva se confirma;
  // al crearla queda "reservada" para que recepción la confirme.
  const idx = habitaciones.findIndex((h) => h.id === habitacionId)
  habitaciones[idx] = { ...habitaciones[idx], estado: 'reservada' }
  writeTable(DB_KEYS.habitaciones, habitaciones)

  return nueva
}

export async function cambiarEstadoReserva(id, nuevoEstado) {
  await delay()
  const reservas = readTable(DB_KEYS.reservas)
  const idx = reservas.findIndex((r) => r.id === id)
  if (idx === -1) throw new ApiError('Reserva no encontrada.', 404)
  reservas[idx] = { ...reservas[idx], estado: nuevoEstado }
  writeTable(DB_KEYS.reservas, reservas)

  // Si la reserva se cancela o se completa, la habitación vuelve a estar disponible.
  const habitaciones = readTable(DB_KEYS.habitaciones)
  const idxHab = habitaciones.findIndex((h) => h.id === reservas[idx].habitacionId)
  if (idxHab !== -1) {
    if (nuevoEstado === 'completada') {
      habitaciones[idxHab] = { ...habitaciones[idxHab], estado: 'disponible' }
    } else if (nuevoEstado === 'confirmada') {
      habitaciones[idxHab] = { ...habitaciones[idxHab], estado: 'ocupada' }
    }
    writeTable(DB_KEYS.habitaciones, habitaciones)
  }

  return reservas[idx]
}

export async function eliminarReserva(id) {
  await delay()
  const reservas = readTable(DB_KEYS.reservas)
  writeTable(DB_KEYS.reservas, reservas.filter((r) => r.id !== id))
  return true
}
