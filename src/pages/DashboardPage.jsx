import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import * as roomService from '../services/roomService.js'
import * as reservationService from '../services/reservationService.js'
import Loader from '../components/Loader.jsx'
import EstadoBadge from '../components/EstadoBadge.jsx'
import { formatearMoneda, formatearFecha } from '../utils/validators.js'

export default function DashboardPage() {
  const { usuario, esRecepcionista } = useAuth()
  const [cargando, setCargando] = useState(true)
  const [habitaciones, setHabitaciones] = useState([])
  const [reservas, setReservas] = useState([])

  useEffect(() => {
    async function cargar() {
      setCargando(true)
      const habs = await roomService.listarHabitaciones()
      const res = esRecepcionista
        ? await reservationService.listarReservas()
        : await reservationService.listarReservasDeCliente(usuario.id)
      setHabitaciones(habs)
      setReservas(res)
      setCargando(false)
    }
    cargar()
  }, [])

  if (cargando) return <Loader texto="Cargando panel..." />

  const disponibles = habitaciones.filter((h) => h.estado === 'disponible').length
  const reservasActivas = reservas.filter((r) => ['pendiente', 'confirmada'].includes(r.estado)).length
  const ingresos = reservas
    .reduce((acc, r) => acc + r.total, 0)

  const proximas = [...reservas]
    .filter((r) => ['pendiente', 'confirmada'].includes(r.estado))
    .sort((a, b) => new Date(a.fechaInicio) - new Date(b.fechaInicio))
    .slice(0, 5)

  return (
    <div className="page">
      <h2>Hola, {usuario.nombre} 👋</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{disponibles}</span>
          <span className="stat-label">Habitaciones disponibles</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{reservasActivas}</span>
          <span className="stat-label">{esRecepcionista ? 'Reservas activas' : 'Mis reservas activas'}</span>
        </div>
        {esRecepcionista && (
          <div className="stat-card">
            <span className="stat-value">{formatearMoneda(ingresos)}</span>
            <span className="stat-label">Ingresos proyectados</span>
          </div>
        )}
        <div className="stat-card">
          <span className="stat-value">{habitaciones.length}</span>
          <span className="stat-label">Total de habitaciones</span>
        </div>
      </div>

      <div className="page">
        <h3>Próximas reservas</h3>
        {proximas.length === 0 ? (
          <p>No hay reservas próximas.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Habitación</th>
                <th>Entrada</th>
                <th>Salida</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {proximas.map((r) => {
                const hab = habitaciones.find((h) => h.id === r.habitacionId)
                return (
                  <tr key={r.id}>
                    <td>{hab ? `${hab.numero} (${hab.tipo})` : 'N/D'}</td>
                    <td>{formatearFecha(r.fechaInicio)}</td>
                    <td>{formatearFecha(r.fechaFin)}</td>
                    <td><EstadoBadge estado={r.estado} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
