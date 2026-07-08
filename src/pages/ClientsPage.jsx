import React, { useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext.jsx'
import * as clientService from '../services/clientService.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Loader from '../components/Loader.jsx'
import { formatearFecha } from '../utils/validators.js'

const VACIO = { nombre: '', apellido: '', email: '', telefono: '' }

export default function ClientsPage() {
  const { showToast } = useToast()
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [aEliminar, setAEliminar] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  async function cargar() {
    setCargando(true)
    setClientes(await clientService.listarClientes())
    setCargando(false)
  }

  useEffect(() => { cargar() }, [])

  function abrirNuevo() {
    setEditando(null)
    setForm(VACIO)
    setError('')
    setModalAbierto(true)
  }

  function abrirEditar(cliente) {
    setEditando(cliente)
    setForm({ ...cliente })
    setError('')
    setModalAbierto(true)
  }

  async function handleGuardar(e) {
    e.preventDefault()
    setError('')
    try {
      if (editando) {
        await clientService.actualizarCliente(editando.id, form)
        showToast('Cliente actualizado.', 'exito')
      } else {
        await clientService.crearCliente(form)
        showToast('Cliente creado. Contraseña temporal: Temporal123', 'exito')
      }
      setModalAbierto(false)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function confirmarEliminar() {
    await clientService.eliminarCliente(aEliminar.id)
    showToast('Cliente eliminado.', 'exito')
    setAEliminar(null)
    cargar()
  }

  const clientesFiltrados = clientes.filter((c) => {
    const texto = `${c.nombre} ${c.apellido} ${c.email}`.toLowerCase()
    return texto.includes(busqueda.toLowerCase())
  })

  if (cargando) return <Loader texto="Cargando clientes..." />

  return (
    <div className="page">
      <div className="page-header">
        <h2>Clientes</h2>
        <button className="btn btn-primary" onClick={abrirNuevo}>+ Nuevo cliente</button>
      </div>

      <input
        className="search-input"
        placeholder="Buscar por nombre, apellido o correo..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <table className="data-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>Registrado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientesFiltrados.map((c) => (
            <tr key={c.id}>
              <td>{c.nombre} {c.apellido}</td>
              <td>{c.email}</td>
              <td>{c.telefono || '—'}</td>
              <td>{formatearFecha(c.creadoEn?.slice(0, 10))}</td>
              <td className="celda-acciones">
                <button className="btn btn-secondary btn-sm" onClick={() => abrirEditar(c)}>Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => setAEliminar(c)}>Eliminar</button>
              </td>
            </tr>
          ))}
          {clientesFiltrados.length === 0 && (
            <tr><td colSpan={5}>No se encontraron clientes.</td></tr>
          )}
        </tbody>
      </table>

      {modalAbierto && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <h3>{editando ? 'Editar cliente' : 'Nuevo cliente'}</h3>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-row">
              <div>
                <label>Nombre</label>
                <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              </div>
              <div>
                <label>Apellido</label>
                <input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
              </div>
            </div>

            <label>Correo electrónico</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />

            <label>Teléfono (9 dígitos)</label>
            <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo="Eliminar cliente"
        mensaje={`¿Seguro que deseas eliminar a ${aEliminar?.nombre} ${aEliminar?.apellido}?`}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setAEliminar(null)}
      />
    </div>
  )
}
