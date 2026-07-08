const express = require('express')
const { store, uid } = require('../db')
const { requireRole } = require('../middleware/auth')
const { isValidCapacidad, isValidPrecio } = require('../validators')

const router = express.Router()

function validar(datos) {
  if (!datos.numero || !datos.tipo) return 'Número y tipo de habitación son obligatorios.'
  if (!isValidPrecio(datos.precio)) return 'El precio debe ser un número mayor a 0.'
  if (!isValidCapacidad(datos.capacidad)) return 'La capacidad debe estar entre 1 y 10 huéspedes.'
  return null
}

router.get('/', (req, res) => res.json(store.habitaciones))

router.get('/:id', (req, res) => {
  const hab = store.habitaciones.find((h) => h.id === req.params.id)
  if (!hab) return res.status(404).json({ error: 'Habitación no encontrada.' })
  res.json(hab)
})

router.post('/', requireRole('admin', 'recepcionista'), (req, res) => {
  const error = validar(req.body || {})
  if (error) return res.status(400).json({ error })
  const nueva = { id: uid('h'), estado: 'disponible', ...req.body }
  store.habitaciones.push(nueva)
  res.status(201).json(nueva)
})

router.put('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const idx = store.habitaciones.findIndex((h) => h.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Habitación no encontrada.' })
  const error = validar(req.body || {})
  if (error) return res.status(400).json({ error })
  store.habitaciones[idx] = { ...store.habitaciones[idx], ...req.body }
  res.json(store.habitaciones[idx])
})

router.delete('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const existe = store.habitaciones.some((h) => h.id === req.params.id)
  if (!existe) return res.status(404).json({ error: 'Habitación no encontrada.' })
  store.habitaciones = store.habitaciones.filter((h) => h.id !== req.params.id)
  res.json({ ok: true })
})

module.exports = router
