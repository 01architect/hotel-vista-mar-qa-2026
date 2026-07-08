const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const habitacionesRoutes = require('./routes/habitaciones')
const reservasRoutes = require('./routes/reservas')
const serviciosRoutes = require('./routes/servicios')
const clientesRoutes = require('./routes/clientes')
const reportesRoutes = require('./routes/reportes')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true, servicio: 'Hotel Vista Mar API', hora: new Date().toISOString() }))

app.use('/api/auth', authRoutes)
app.use('/api/habitaciones', habitacionesRoutes)
app.use('/api/reservas', reservasRoutes)
app.use('/api/servicios', serviciosRoutes)
app.use('/api/clientes', clientesRoutes)
app.use('/api/reportes', reportesRoutes)

app.use((req, res) => res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` }))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Hotel Vista Mar API escuchando en http://localhost:${PORT}`)
  console.log('Prueba GET http://localhost:4000/api/health')
})
