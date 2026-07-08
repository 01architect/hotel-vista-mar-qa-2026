const express = require('express')
const { store, uid } = require('../db')
const { isValidEmail, isValidPassword } = require('../validators')

const router = express.Router()

router.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  const usuario = store.usuarios.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase())
  if (!usuario || usuario.password !== password) {
    return res.status(401).json({ error: 'El correo o la contraseña son incorrectos.' })
  }
  const { password: _p, ...usuarioSeguro } = usuario
  res.json(usuarioSeguro)
})

router.post('/register', (req, res) => {
  const { nombre, apellido, email, telefono, password } = req.body || {}
  if (!nombre || !apellido) return res.status(400).json({ error: 'Nombre y apellido son obligatorios.' })
  if (!isValidEmail(email)) return res.status(400).json({ error: 'El correo electrónico no tiene un formato válido.' })
  if (!isValidPassword(password)) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.' })
  }
  if (store.usuarios.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo.' })
  }
  const nuevo = { id: uid('u'), nombre, apellido, email, telefono: telefono || '', password, rol: 'cliente', creadoEn: new Date().toISOString() }
  store.usuarios.push(nuevo)
  const { password: _p, ...usuarioSeguro } = nuevo
  res.status(201).json(usuarioSeguro)
})

router.post('/forgot-password', (req, res) => {
  const { email } = req.body || {}
  const usuario = store.usuarios.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase())
  if (!usuario) return res.json({ enviado: true }) // no revelamos si el correo existe
  const token = uid('rst')
  const expiraEn = Date.now() + 15 * 60 * 1000
  store.resetTokens = store.resetTokens.filter((t) => t.userId !== usuario.id)
  store.resetTokens.push({ token, userId: usuario.id, expiraEn })
  res.json({ enviado: true, token })
})

router.post('/reset-password', (req, res) => {
  const { token, password } = req.body || {}
  if (!isValidPassword(password)) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.' })
  }
  const registro = store.resetTokens.find((t) => t.token === token)
  if (!registro) return res.status(400).json({ error: 'El enlace de recuperación no es válido.' })
  const usuario = store.usuarios.find((u) => u.id === registro.userId)
  if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' })
  usuario.password = password
  store.resetTokens = store.resetTokens.filter((t) => t.token !== token)
  res.json({ ok: true })
})

module.exports = router
