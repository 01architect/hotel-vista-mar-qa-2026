import { api, ApiError } from './api.js'
import { isValidPrecio } from '../utils/validators.js'

export async function listarServicios() {
  return api.list('servicios')
}

export async function obtenerServicio(id) {
  return api.get('servicios', id)
}

function validarServicio({ nombre, categoria, precio }) {
  if (!nombre || !categoria) throw new ApiError('Nombre y categoría son obligatorios.', 400)
  if (!isValidPrecio(precio)) throw new ApiError('El precio debe ser un número mayor a 0.', 400)
}

export async function crearServicio(datos) {
  validarServicio(datos)
  return api.create('servicios', { ...datos, activo: datos.activo ?? true })
}

export async function actualizarServicio(id, datos) {
  validarServicio(datos)
  return api.update('servicios', id, datos)
}

export async function eliminarServicio(id) {
  return api.remove('servicios', id)
}
