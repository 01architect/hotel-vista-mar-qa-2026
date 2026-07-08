const express = require('express')
const { store, uid } = require('../db')
const { requireRole } = require('../middleware/auth')
const { isValidRangoFechas, isFechaFutura, calcularNoches } = require('../validators')

const router = express.Router()

function habitacionDisponibleEnRango(habitacionId, fechaInicio, fechaFin, excluirId = null) {
  const nuevoInicio = new Date(fechaInicio)
  const nuevoFin = new Date(fechaFin)
  return !store.reservas.some((r) => {
    if (r.id === excluirId) return false
    if (r.habitacionId !== habitacionId) return false
    if (r.estado === 'cancelada') return false
    const existenteInicio = new Date(r.fechaInicio)
    const existenteFin = new Date(r.fechaFin)
    return nuevoInicio <= existenteFin && existenteInicio <= nuevoFin
  })
}

function calcularTotal(habitacion, fechaInicio, fechaFin, serviciosSeleccionados) {
  const noches = calcularNoches(fechaInicio, fechaFin)
  const totalServicios = serviciosSeleccionados.reduce((acc, s) => acc + s.precio, 0)
  return noches * habitacion.precio
}

// GET /api/reservas -> admin/recepcionista ven todas; cliente solo las suyas
router.get('/', (req, res) => {
  const rol = req.header('x-user-role')
  const userId = req.header('x-user-id')
  if (rol === 'admin' || rol === 'recepcionista') return res.json(store.reservas)
  if (rol === 'cliente' && userId) return res.json(store.reservas.filter((r) => r.clienteId === userId))
  return res.status(401).json({ error: 'Se requieren las cabeceras x-user-role y x-user-id.' })
})

router.get('/:id', (req, res) => {
  const r = store.reservas.find((x) => x.id === req.params.id)
  if (!r) return res.status(404).json({ error: 'Reserva no encontrada.' })
  res.json(r)
})

router.post('/', (req, res) => {
  const { clienteId, habitacionId, fechaInicio, fechaFin, huespedes, servicios } = req.body || {}
  if (!clienteId || !habitacionId) return res.status(400).json({ error: 'Cliente y habitación son obligatorios.' })
  if (!isValidRangoFechas(fechaInicio, fechaFin)) return res.status(400).json({ error: 'La fecha de salida debe ser posterior a la fecha de entrada.' })
  if (!isFechaFutura(fechaInicio)) return res.status(400).json({ error: 'La fecha de entrada no puede ser anterior a hoy.' })

  const habitacion = store.habitaciones.find((h) => h.id === habitacionId)
  if (!habitacion) return res.status(404).json({ error: 'Habitación no encontrada.' })
  if (habitacion.estado === 'mantenimiento') return res.status(409).json({ error: 'La habitación está en mantenimiento y no puede reservarse.' })
  if (Number(huespedes) > habitacion.capacidad) return res.status(400).json({ error: `La habitación admite un máximo de ${habitacion.capacidad} huéspedes.` })
  if (!habitacionDisponibleEnRango(habitacionId, fechaInicio, fechaFin)) return res.status(409).json({ error: 'La habitación ya está reservada en esas fechas.' })

  const serviciosSeleccionados = store.servicios.filter((s) => (servicios || []).includes(s.id))
  const total = calcularTotal(habitacion, fechaInicio, fechaFin, serviciosSeleccionados)

  const nueva = { id: uid('r'), clienteId, habitacionId, fechaInicio, fechaFin, huespedes: Number(huespedes), servicios: servicios || [], estado: 'pendiente', total, creadoEn: new Date().toISOString() }
  store.reservas.push(nueva)
  habitacion.estado = 'reservada'
  res.status(201).json(nueva)
})

router.patch('/:id/estado', (req, res) => {
  const { estado } = req.body || {}
  const idx = store.reservas.findIndex((r) => r.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Reserva no encontrada.' })
  store.reservas[idx].estado = estado

  const habitacion = store.habitaciones.find((h) => h.id === store.reservas[idx].habitacionId)
  if (habitacion) {
    if (estado === 'completada') habitacion.estado = 'disponible'
    else if (estado === 'confirmada') habitacion.estado = 'ocupada'
  }
  res.json(store.reservas[idx])
})

router.delete('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const existe = store.reservas.some((r) => r.id === req.params.id)
  if (!existe) return res.status(404).json({ error: 'Reserva no encontrada.' })
  store.reservas = store.reservas.filter((r) => r.id !== req.params.id)
  res.json({ ok: true })
})

module.exports = router
