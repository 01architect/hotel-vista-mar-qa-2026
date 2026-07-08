const express = require('express')
const { store } = require('../db')
const { requireRole } = require('../middleware/auth')
const { isValidEmail, isValidPhone } = require('../validators')

const router = express.Router()

function sinPassword(u) {
  const { password, ...resto } = u
  return resto
}

router.get('/', (req, res) => {
  res.json(store.usuarios.filter((u) => u.rol === 'cliente').map(sinPassword))
})

router.get('/:id', (req, res) => {
  const c = store.usuarios.find((u) => u.id === req.params.id && u.rol === 'cliente')
  if (!c) return res.status(404).json({ error: 'Cliente no encontrado.' })
  res.json(sinPassword(c))
})

router.post('/', requireRole('admin', 'recepcionista'), (req, res) => {
  const { nombre, apellido, email, telefono } = req.body || {}
  if (!nombre || !apellido) return res.status(400).json({ error: 'Nombre y apellido son obligatorios.' })
  if (!isValidEmail(email)) return res.status(400).json({ error: 'El correo electrónico no tiene un formato válido.' })
  if (telefono && !isValidPhone(telefono)) return res.status(400).json({ error: 'El teléfono debe tener 9 dígitos.' })
  if (store.usuarios.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'Ya existe un usuario registrado con ese correo.' })
  }
  const nuevo = { id: `u-${Date.now().toString(36)}`, nombre, apellido, email, telefono: telefono || '', password: 'Temporal123', rol: 'cliente', creadoEn: new Date().toISOString() }
  store.usuarios.push(nuevo)
  res.status(201).json(sinPassword(nuevo))
})

router.put('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const idx = store.usuarios.findIndex((u) => u.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Cliente no encontrado.' })
  if (req.body?.email && !isValidEmail(req.body.email)) return res.status(400).json({ error: 'El correo electrónico no tiene un formato válido.' })
  if (req.body?.telefono && !isValidPhone(req.body.telefono)) return res.status(400).json({ error: 'El teléfono debe tener 9 dígitos.' })
  store.usuarios[idx] = { ...store.usuarios[idx], ...req.body }
  res.json(sinPassword(store.usuarios[idx]))
})

router.delete('/:id', requireRole('admin', 'recepcionista'), (req, res) => {
  const existe = store.usuarios.some((u) => u.id === req.params.id)
  if (!existe) return res.status(404).json({ error: 'Cliente no encontrado.' })
  store.usuarios = store.usuarios.filter((u) => u.id !== req.params.id)
  res.json({ ok: true })
})

module.exports = router
