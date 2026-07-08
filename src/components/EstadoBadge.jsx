import React from 'react'

const ESTILOS = {
  disponible: 'badge badge-verde',
  ocupada: 'badge badge-rojo',
  reservada: 'badge badge-amarillo',
  mantenimiento: 'badge badge-gris',
  pendiente: 'badge badge-amarillo',
  confirmada: 'badge badge-azul',
  cancelada: 'badge badge-rojo',
  completada: 'badge badge-verde',
}

export default function EstadoBadge({ estado }) {
  return <span className={ESTILOS[estado] || 'badge'}>{estado}</span>
}
