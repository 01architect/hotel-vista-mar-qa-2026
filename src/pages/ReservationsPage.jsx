import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import * as reservationService from '../services/reservationService.js'
import * as roomService from '../services/roomService.js'
import * as serviceService from '../services/serviceService.js'
import * as clientService from '../services/clientService.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Loader from '../components/Loader.jsx'
import { formatearMoneda, formatearFecha, calcularNoches } from '../utils/validators.js'

const VACIO = { clienteId: '', habitacionId: '', fechaInicio: '', fechaFin: '', huespedes: 1, servicios: [] }

export default function ReservationsPage() {
  const { usuario, esRecepcionista } = useAuth()
  const { showToast } = useToast()

  const [reservas, setReservas] = useState([])
  const [habitaciones, setHabitaciones] = useState([])
  const [servicios, setServicios] = useState([])
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aCancelar, setACancelar] = useState(null)
  const [aEliminar, setAEliminar] = useState(null)

  async function cargarTodo() {
    setCargando(true)
    const [listaReservas, listaHabitaciones, listaServicios] = await Promise.all([
      esRecepcionista ? reservationService.listarReservas() : reservationService.listarReservasDeCliente(usuario.id),
      roomService.listarHabitaciones(),
      serviceService.listarServicios(),
    ])
    setReservas(listaReservas)
    setHabitaciones(listaHabitaciones)
    setServicios(listaServicios.filter((s) => s.activo))
    if (esRecepcionista) {
      setClientes(await clientService.listarClientes())
    }
    setCargando(false)
  }

  useEffect(() => { cargarTodo() }, [])

  function abrirNuevo() {
    setForm({ ...VACIO, clienteId: esRecepcionista ? '' : usuario.id })
    setError('')
    setModalAbierto(true)
  }

  function toggleServicio(id) {
    setForm((prev) => ({
      ...prev,
      servicios: prev.servicios.includes(id)
        ? prev.servicios.filter((s) => s !== id)
        : [...prev.servicios, id],
    }))
  }

  const habitacionSeleccionada = habitaciones.find((h) => h.id === form.habitacionId)
  const nochesEstimadas = form.fechaInicio && form.fechaFin ? calcularNoches(form.fechaInicio, form.fechaFin) : 0
  const totalEstimado = useMemo(() => {
    if (!habitacionSeleccionada || nochesEstimadas <= 0) return 0
    const totalServicios = servicios
      .filter((s) => form.servicios.includes(s.id))
      .reduce((acc, s) => acc + s.precio, 0)
    return nochesEstimadas * habitacionSeleccionada.precio + totalServicios
  }, [habitacionSeleccionada, nochesEstimadas, form.servicios, servicios])

  async function handleCrear(e) {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      await reservationService.crearReserva(form)
      showToast('Reserva creada correctamente.', 'exito')
      setModalAbierto(false)
      cargarTodo()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(reserva, nuevoEstado) {
    await reservationService.cambiarEstadoReserva(reserva.id, nuevoEstado)
    showToast(`Reserva marcada como ${nuevoEstado}.`, 'exito')
    cargarTodo()
  }

  async function confirmarCancelacion() {
    await reservationService.cambiarEstadoReserva(aCancelar.id, 'cancelada')
    showToast('Reserva cancelada.', 'exito')
    setACancelar(null)
    cargarTodo()
  }

  async function confirmarEliminacion() {
    await reservationService.eliminarReserva(aEliminar.id)
    showToast('Reserva eliminada.', 'exito')
    setAEliminar(null)
    cargarTodo()
  }

  function nombreHabitacion(id) {
    const h = habitaciones.find((hab) => hab.id === id)
    return h ? `${h.numero} (${h.tipo})` : 'N/D'
  }
  function nombreCliente(id) {
    const c = clientes.find((cl) => cl.id === id)
    if (c) return `${c.nombre} ${c.apellido}`
    if (usuario.id === id) return `${usuario.nombre} ${usuario.apellido}`
    return 'N/D'
  }

  if (cargando) return <Loader texto="Cargando reservas..." />

  return (
    <div className="page">
      <div className="page-header">
        <h2>Reservas</h2>
        <button className="btn btn-primary" onClick={abrirNuevo}>+ Nueva reserva</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            {esRecepcionista && <th>Cliente</th>}
            <th>Habitación</th>
            <th>Entrada</th>
            <th>Salida</th>
            <th>Huéspedes</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((r) => (
            <tr key={r.id}>
              {esRecepcionista && <td>{nombreCliente(r.clienteId)}</td>}
              <td>{nombreHabitacion(r.habitacionId)}</td>
              <td>{formatearFecha(r.fechaInicio)}</td>
              <td>{formatearFecha(r.fechaFin)}</td>
              <td>{r.huespedes}</td>
              <td>{formatearMoneda(r.total)}</td>
              <td><EstadoBadge estado={r.estado} /></td>
              <td className="celda-acciones">
                {esRecepcionista && r.estado === 'pendiente' && (
                  <button className="btn btn-secondary btn-sm" onClick={() => cambiarEstado(r, 'confirmada')}>Confirmar</button>
                )}
                {esRecepcionista && r.estado === 'confirmada' && (
                  <button className="btn btn-secondary btn-sm" onClick={() => cambiarEstado(r, 'completada')}>Completar</button>
                )}
                {['pendiente', 'confirmada'].includes(r.estado) && (
                  <button className="btn btn-danger btn-sm" onClick={() => setACancelar(r)}>Cancelar</button>
                )}
                {esRecepcionista && (
                  <button className="btn btn-secondary btn-sm" onClick={() => setAEliminar(r)}>Eliminar</button>
                )}
              </td>
            </tr>
          ))}
          {reservas.length === 0 && (
            <tr><td colSpan={esRecepcionista ? 8 : 7}>Aún no hay reservas registradas.</td></tr>
          )}
        </tbody>
      </table>

      {modalAbierto && (
        <div className="modal-overlay">
          <form className="modal-box modal-box-lg" onSubmit={handleCrear}>
            <h3>Nueva reserva</h3>
            {error && <div className="alert alert-error">{error}</div>}

            {esRecepcionista && (
              <>
                <label>Cliente</label>
                <select value={form.clienteId} onChange={(e) => setForm({ ...form, clienteId: e.target.value })} required>
                  <option value="">Selecciona un cliente</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre} {c.apellido} — {c.email}</option>
                  ))}
                </select>
              </>
            )}

            <label>Habitación</label>
            <select value={form.habitacionId} onChange={(e) => setForm({ ...form, habitacionId: e.target.value })} required>
              <option value="">Selecciona una habitación</option>
              {habitaciones.filter((h) => h.estado !== 'mantenimiento').map((h) => (
                <option key={h.id} value={h.id}>
                  {h.numero} · {h.tipo} · {formatearMoneda(h.precio)}/noche · hasta {h.capacidad} huéspedes
                </option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label>Fecha de entrada</label>
                <input type="date" value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} required />
              </div>
              <div>
                <label>Fecha de salida</label>
                <input type="date" value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} required />
              </div>
            </div>

            <label>Número de huéspedes</label>
            <input
              type="number"
              min="1"
              max={habitacionSeleccionada?.capacidad || 10}
              value={form.huespedes}
              onChange={(e) => setForm({ ...form, huespedes: Number(e.target.value) })}
            />

            <label>Servicios adicionales</label>
            <div className="checkbox-grid">
              {servicios.map((s) => (
                <label key={s.id} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.servicios.includes(s.id)}
                    onChange={() => toggleServicio(s.id)}
                  />
                  {s.nombre} ({formatearMoneda(s.precio)})
                </label>
              ))}
            </div>

            <div className="resumen-total">
              <span>{nochesEstimadas > 0 ? `${nochesEstimadas} noche(s)` : 'Selecciona fechas'}</span>
              <strong>{formatearMoneda(totalEstimado)}</strong>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">
                {guardando ? 'Reservando...' : 'Confirmar reserva'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        abierto={Boolean(aCancelar)}
        titulo="Cancelar reserva"
        mensaje="¿Seguro que deseas cancelar esta reserva? La habitación quedará disponible nuevamente."
        onConfirmar={confirmarCancelacion}
        onCancelar={() => setACancelar(null)}
      />
      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo="Eliminar reserva"
        mensaje="¿Seguro que deseas eliminar este registro de reserva de forma permanente?"
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setAEliminar(null)}
      />
    </div>
  )
}
