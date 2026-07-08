import { api } from './api.js'
import { isValidCapacidad, isValidPrecio } from '../utils/validators.js'
import { ApiError } from './api.js'

export async function listarHabitaciones() {
  return api.list('habitaciones')
}

export async function obtenerHabitacion(id) {
  return api.get('habitaciones', id)
}

function validarHabitacion({ numero, tipo, precio, capacidad }) {
  if (!numero || !tipo) throw new ApiError('Número y tipo de habitación son obligatorios.', 400)
  if (!isValidPrecio(precio)) throw new ApiError('El precio debe ser un número mayor a 0.', 400)
  if (!isValidCapacidad(capacidad)) throw new ApiError('La capacidad debe estar entre 1 y 10 huéspedes.', 400)
}

export async function crearHabitacion(datos) {
  validarHabitacion(datos)
  return api.create('habitaciones', { ...datos, estado: datos.estado || 'disponible' })
}

export async function actualizarHabitacion(id, datos) {
  validarHabitacion(datos)
  return api.update('habitaciones', id, datos)
}

export async function eliminarHabitacion(id) {
  return api.remove('habitaciones', id)
}
