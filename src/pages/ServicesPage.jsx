import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import * as serviceService from '../services/serviceService.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Loader from '../components/Loader.jsx'
import { formatearMoneda } from '../utils/validators.js'

const VACIO = { nombre: '', categoria: 'Restaurante', precio: '', descripcion: '', activo: true }

export default function ServicesPage() {
  const { esRecepcionista } = useAuth()
  const { showToast } = useToast()

  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [aEliminar, setAEliminar] = useState(null)

  async function cargar() {
    setCargando(true)
    setServicios(await serviceService.listarServicios())
    setCargando(false)
  }

  useEffect(() => { cargar() }, [])

  function abrirNuevo() {
    setEditando(null)
    setForm(VACIO)
    setError('')
    setModalAbierto(true)
  }

  function abrirEditar(servicio) {
    setEditando(servicio)
    setForm({ ...servicio })
    setError('')
    setModalAbierto(true)
  }

  async function handleGuardar(e) {
    e.preventDefault()
    setError('')
    try {
      const datos = { ...form, precio: Number(form.precio) }
      if (editando) {
        await serviceService.actualizarServicio(editando.id, datos)
        showToast('Servicio actualizado.', 'exito')
      } else {
        await serviceService.crearServicio(datos)
        showToast('Servicio creado.', 'exito')
      }
      setModalAbierto(false)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function confirmarEliminar() {
    await serviceService.eliminarServicio(aEliminar.id)
    showToast('Servicio eliminado.', 'exito')
    setAEliminar(null)
    cargar()
  }

  if (cargando) return <Loader texto="Cargando servicios..." />

  return (
    <div className="page">
      <div className="page-header">
        <h2>Servicios adicionales</h2>
        {esRecepcionista && <button className="btn btn-primary" onClick={abrirNuevo}>+ Nuevo servicio</button>}
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Estado</th>
            {esRecepcionista && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {servicios.map((s) => (
            <tr key={s.id}>
              <td>
                <strong>{s.nombre}</strong>
                <div className="celda-secundaria">{s.descripcion}</div>
              </td>
              <td>{s.categoria}</td>
              <td>{formatearMoneda(s.precio)}</td>
              <td>{s.activo ? <span className="badge badge-verde">Activo</span> : <span className="badge badge-gris">Inactivo</span>}</td>
              {esRecepcionista && (
                <td className="celda-acciones">
                  <button className="btn btn-secondary btn-sm" onClick={() => abrirEditar(s)}>Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setAEliminar(s)}>Eliminar</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {modalAbierto && (
        <div className="modal-overlay">
          <form className="modal-box" onSubmit={handleGuardar}>
            <h3>{editando ? 'Editar servicio' : 'Nuevo servicio'}</h3>
            {error && <div className="alert alert-error">{error}</div>}

            <label>Nombre</label>
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />

            <label>Categoría</label>
            <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              <option>Restaurante</option>
              <option>Spa</option>
              <option>Transporte</option>
              <option>Lavandería</option>
            </select>

            <label>Precio (S/)</label>
            <input type="number" min="1" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} />

            <label>Descripción</label>
            <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={3} />

            <label className="checkbox-label">
              <input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} />
              Servicio activo
            </label>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalAbierto(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo="Eliminar servicio"
        mensaje={`¿Seguro que deseas eliminar "${aEliminar?.nombre}"?`}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setAEliminar(null)}
      />
    </div>
  )
}
