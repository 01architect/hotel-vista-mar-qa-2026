import React from 'react'

export default function Loader({ texto = 'Cargando...' }) {
  return (
    <div className="loader-wrap">
      <div className="spinner" />
      <span>{texto}</span>
    </div>
  )
}
