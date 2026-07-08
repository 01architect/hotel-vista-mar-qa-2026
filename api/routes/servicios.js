const express = require('express')
const { store, uid } = require('../db')
const { requireRole } = require('../middleware/auth')
const { isValidPrecio } = require('../validators')

const router = express.Router()

function validar(datos) {
  if (!datos.nombre || !datos.categoria) return 'Nombre y categoría son obligatorios.'
  if (!isValidPrecio(datos.precio)) return 'El precio debe ser un número mayor a 0.'
  return null
}

router.get('/', (req, res) => res.json(store.servicios))

router.get('/:id', (req, res) => {
  const s = store.servicios.find((x) => x.id === req.params.id)
  if (!s) return res.status(404).json({ error: 'Servicio no encontrado.' })
  res.json(s)
})

router.post('/', requireRole('admin', 'recepcionista'), (req, res) => {
  const error = validar(req.body || {})
  if (error) return res.status(400).json({ error })
  const nuevo = { id: uid('s'), activo: true, ...req.body }
  store.servicios.push(nuevo)
  res.status(201).json(nuevo)
})

router.put('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const idx = store.servicios.findIndex((s) => s.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Servicio no encontrado.' })
  const error = validar(req.body || {})
  if (error) return res.status(400).json({ error })
  store.servicios[idx] = { ...store.servicios[idx], ...req.body }
  res.json(store.servicios[idx])
})

router.delete('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const existe = store.servicios.some((s) => s.id === req.params.id)
  if (!existe) return res.status(404).json({ error: 'Servicio no encontrado.' })
  store.servicios = store.servicios.filter((s) => s.id !== req.params.id)
  res.json({ ok: true })
})

module.exports = router
