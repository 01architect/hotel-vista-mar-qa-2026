const express = require('express')
const { store } = require('../db')

const router = express.Router()

router.get('/resumen', (req, res) => {
  const disponibles = store.habitaciones.filter((h) => h.estado === 'disponible').length
  const reservasActivas = store.reservas.filter((r) => ['pendiente', 'confirmada'].includes(r.estado)).length
  const ingresosProyectados = store.reservas
    .reduce((acc, r) => acc + r.total, 0)

  res.json({
    habitacionesDisponibles: disponibles,
    totalHabitaciones: store.habitaciones.length,
    reservasActivas,
    ingresosProyectados,
  })
})

module.exports = router
