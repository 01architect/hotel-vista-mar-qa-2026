import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import * as roomService from '../services/roomService.js'
import EstadoBadge from '../components/EstadoBadge.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Loader from '../components/Loader.jsx'
import { formatearMoneda } from '../utils/validators.js'

const VACIO = { numero: '', tipo: 'Individual', precio: '', capacidad: 1, descripcion: '', piso: 1, estado: 'disponible' }

export default function RoomsPage() {
  const { esRecepcionista } = useAuth()
  const { showToast } = useToast()

  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [aEliminar, setAEliminar] = useState(null)
  const [filtroTipo, setFiltroTipo] = useState('todos')

  async function cargar() {
    setCargando(true)
    const datos = await roomService.listarHabitaciones()
    setHabitaciones(datos)
    setCargando(false)
  }

  useEffect(() => { cargar() }, [])

  function abrirNuevo() {
    setEditando(null)
    setForm(VACIO)
    setError('')
    setModalAbierto(true)
  }

  function abrirEditar(hab) {
    setEditando(hab)
    setForm({ ...hab })
    setError('')
    setModalAbierto(true)
  }

  async function handleGuardar(e) {
    e.preventDefault()
    setError('')
    try {
      const datos = { ...form, precio: Number(form.precio), capacidad: Number(form.capacidad) }
      if (editando) {
        await roomService.actualizarHabitacion(editando.id, datos)
        showToast('Habitación actualizada.', 'exito')
      } else {
        await roomService.crearHabitacion(datos)
        showToast('Habitación creada.', 'exito')
      }
      setModalAbierto(false)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function confirmarEliminar() {
    await roomService.eliminarHabitacion(aEliminar.id)
    showToast('Habitación eliminada.', 'exito')
    setAEliminar(null)
    cargar()
  }

  const habitacionesFiltradas = habitaciones.filter((h) => filtroTipo === 'todos' || h.tipo === filtroTipo)

  if (cargando) return <Loader texto="Cargando habitaciones..." />

  return (
    <div className="page">
      <div className="page-header">
        <h2>Habitaciones</h2>
        {esRecepcionista && <button className="btn btn-primary" onClick={abrirNuevo}>+ Nueva habitación</button>}
      </div>

      <div className="filters">
        <label>Filtrar por tipo:</label>
        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="Individual">Individual</option>
          <option value="Doble">Doble</option>
          <option value="Suite">Suite</option>
        </select>
      </div>

      <div className="card-grid">
        {habitacionesFiltradas.map((hab) => (
          <div className="room-card" key={hab.id}>
            <div className="room-card-header">
              <h3>Habitación {hab.numero}</h3>
              <EstadoBadge estado={hab.estado} />
            </div>
            <p className="room-tipo">{hab.tipo} · Piso {hab.piso} · hasta {hab.capacidad} huéspedes</p>
            <p className="room-desc">{hab.descripcion}</p>
            <p className="room-precio">{formatearMoneda(hab.precio)} / noche</p>
            {esRecepcionista && (
              <div className="room-card-actions">
                <button className="btn btn-secondary" onClick={() => abrirEditar(hab)}>Editar</button>
                <button className="btn btn-danger" onClick={() => roomService.eliminarHabitacion(hab.id).then(cargar)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
        {habitacionesFiltradas.length === 0 && <p>No hay habitaciones que coincidan con el filtro.</p>}
      </div>

      {modalAbierto && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <h3>{editando ? 'Editar habitación' : 'Nueva habitación'}</h3>
            {error && <div className="alert alert-error">{error}</div>}

            <label>Número</label>
            <input value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} />

            <label>Tipo</label>
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option>Individual</option>
              <option>Doble</option>
              <option>Suite</option>
            </select>

            <div className="form-row">
              <div>
                <label>Precio por noche (S/)</label>
                <input type="number" min="1" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} />
              </div>
              <div>
                <label>Capacidad (1-10)</label>
                <input type="number" min="1" max="10" value={form.capacidad} onChange={(e) => setForm({ ...form, capacidad: e.target.value })} />
              </div>
            </div>

            <label>Piso</label>
            <input type="number" min="1" value={form.piso} onChange={(e) => setForm({ ...form, piso: Number(e.target.value) })} />

            <label>Estado</label>
            <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>
              <option value="disponible">Disponible</option>
              <option value="mantenimiento">Mantenimiento</option>
            </select>

            <label>Descripción</label>
            <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={3} />

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo="Eliminar habitación"
        mensaje={`¿Seguro que deseas eliminar la habitación ${aEliminar?.numero}? Esta acción no se puede deshacer.`}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setAEliminar(null)}
      />
    </div>
  )
}
