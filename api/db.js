// "Base de datos" en memoria para la API de práctica. Se reinicia con
// los datos de ejemplo cada vez que se reinicia el servidor
// (node server.js) — esto es intencional para que cada sesión de
// pruebas empiece desde un estado conocido y reproducible.
//
// Estos datos son los mismos que los del sistema web (src/data/seed.js),
// para que ambas superficies de prueba (interfaz y API) partan de la
// misma información.

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function seed() {
  return {
    usuarios: [
      { id: 'u-1', nombre: 'Ana', apellido: 'Torres', email: 'admin@hotelvistamar.com', telefono: '987654321', password: 'Admin123', rol: 'admin', creadoEn: '2026-01-05T10:00:00.000Z' },
      { id: 'u-2', nombre: 'Luis', apellido: 'Ramírez', email: 'recepcion@hotelvistamar.com', telefono: '987654322', password: 'Recep123', rol: 'recepcionista', creadoEn: '2026-01-06T10:00:00.000Z' },
      { id: 'u-3', nombre: 'María', apellido: 'Gómez', email: 'cliente@correo.com', telefono: '987654323', password: 'Cliente123', rol: 'cliente', creadoEn: '2026-01-10T10:00:00.000Z' },
      { id: 'u-4', nombre: 'Carlos', apellido: 'Mendoza', email: 'carlos.mendoza@correo.com', telefono: '987654324', password: 'Cliente123', rol: 'cliente', creadoEn: '2026-02-14T10:00:00.000Z' },
      { id: 'u-5', nombre: 'Lucía', apellido: 'Fernández', email: 'lucia.fernandez@correo.com', telefono: '987654325', password: 'Cliente123', rol: 'cliente', creadoEn: '2026-03-02T10:00:00.000Z' },
    ],
    habitaciones: [
      { id: 'h-1', numero: '101', tipo: 'Individual', precio: 120, capacidad: 1, estado: 'reservada', descripcion: 'Habitación individual con vista a la ciudad.', piso: 1 },
      { id: 'h-2', numero: '102', tipo: 'Doble', precio: 180, capacidad: 2, estado: 'disponible', descripcion: 'Habitación doble con cama king size.', piso: 1 },
      { id: 'h-3', numero: '201', tipo: 'Suite', precio: 320, capacidad: 4, estado: 'ocupada', descripcion: 'Suite familiar con sala de estar y balcón.', piso: 2 },
      { id: 'h-4', numero: '202', tipo: 'Doble', precio: 190, capacidad: 2, estado: 'mantenimiento', descripcion: 'Habitación doble con vista al mar.', piso: 2 },
      { id: 'h-5', numero: '301', tipo: 'Suite', precio: 350, capacidad: 4, estado: 'ocupada', descripcion: 'Suite ejecutiva con jacuzzi privado.', piso: 3 },
    ],
    servicios: [
      { id: 's-1', nombre: 'Desayuno Buffet', categoria: 'Restaurante', precio: 25, descripcion: 'Buffet internacional de 6:00 a 10:30 am.', activo: true },
      { id: 's-2', nombre: 'Acceso a Spa', categoria: 'Spa', precio: 60, descripcion: 'Sesión de una hora en spa y sauna.', activo: true },
      { id: 's-3', nombre: 'Traslado Aeropuerto', categoria: 'Transporte', precio: 40, descripcion: 'Traslado privado ida y vuelta al aeropuerto.', activo: true },
      { id: 's-4', nombre: 'Lavandería Express', categoria: 'Lavandería', precio: 15, descripcion: 'Servicio de lavado en 24 horas.', activo: true },
      { id: 's-5', nombre: 'Cena Romántica', categoria: 'Restaurante', precio: 80, descripcion: 'Cena a la luz de las velas para dos personas.', activo: false },
    ],
    reservas: [
      { id: 'r-1', clienteId: 'u-3', habitacionId: 'h-3', fechaInicio: '2026-07-20', fechaFin: '2026-07-23', huespedes: 2, servicios: ['s-1', 's-2'], estado: 'confirmada', total: 1010, creadoEn: '2026-07-01T15:00:00.000Z' },
      { id: 'r-2', clienteId: 'u-4', habitacionId: 'h-2', fechaInicio: '2026-06-10', fechaFin: '2026-06-14', huespedes: 2, servicios: ['s-1'], estado: 'completada', total: 745, creadoEn: '2026-06-01T09:30:00.000Z' },
      { id: 'r-3', clienteId: 'u-5', habitacionId: 'h-1', fechaInicio: '2026-07-15', fechaFin: '2026-07-17', huespedes: 1, servicios: [], estado: 'pendiente', total: 240, creadoEn: '2026-07-05T11:00:00.000Z' },
      { id: 'r-4', clienteId: 'u-3', habitacionId: 'h-5', fechaInicio: '2026-06-25', fechaFin: '2026-06-28', huespedes: 3, servicios: ['s-3'], estado: 'cancelada', total: 1090, creadoEn: '2026-06-15T14:20:00.000Z' },
      { id: 'r-5', clienteId: 'u-4', habitacionId: 'h-2', fechaInicio: '2026-08-01', fechaFin: '2026-08-05', huespedes: 2, servicios: ['s-4'], estado: 'pendiente', total: 735, creadoEn: '2026-07-06T16:45:00.000Z' },
      { id: 'r-6', clienteId: 'u-5', habitacionId: 'h-5', fechaInicio: '2026-07-10', fechaFin: '2026-07-12', huespedes: 2, servicios: ['s-1', 's-2', 's-5'], estado: 'confirmada', total: 865, creadoEn: '2026-07-02T08:10:00.000Z' },
    ],
    resetTokens: [],
  }
}

const store = seed()

module.exports = { store, uid, reseed: () => Object.assign(store, seed()) }
