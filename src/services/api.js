// Capa de acceso a datos que simula un backend REST real.
// Usa localStorage como "base de datos" y agrega latencia + posibles
// errores para que el comportamiento se sienta como una llamada HTTP real.
// Esto permite a los estudiantes probar la lógica de negocio (caja blanca)
// sin depender de un servidor externo.

import { SEED_USERS, SEED_HABITACIONES, SEED_SERVICIOS, SEED_RESERVAS } from '../data/seed.js'

const DB_KEYS = {
  usuarios: 'hvm_usuarios',
  habitaciones: 'hvm_habitaciones',
  servicios: 'hvm_servicios',
  reservas: 'hvm_reservas',
  sesion: 'hvm_sesion',
  resetTokens: 'hvm_reset_tokens',
}

// Versión de los datos de ejemplo. Súbela cada vez que cambies el
// contenido de src/data/seed.js: así, cualquier navegador que ya tenía
// datos guardados de una versión anterior del sistema se reinicia
// automáticamente con los datos nuevos, en vez de quedarse con los
// antiguos (localStorage no se sobrescribe solo).
const SEED_VERSION = '2'
const SEED_VERSION_KEY = 'hvm_seed_version'

function seedIfEmpty() {
  const versionInstalada = localStorage.getItem(SEED_VERSION_KEY)
  if (versionInstalada === SEED_VERSION) return

  localStorage.setItem(DB_KEYS.usuarios, JSON.stringify(SEED_USERS))
  localStorage.setItem(DB_KEYS.habitaciones, JSON.stringify(SEED_HABITACIONES))
  localStorage.setItem(DB_KEYS.servicios, JSON.stringify(SEED_SERVICIOS))
  localStorage.setItem(DB_KEYS.reservas, JSON.stringify(SEED_RESERVAS))
  localStorage.removeItem(DB_KEYS.resetTokens)
  localStorage.removeItem(DB_KEYS.sesion)
  localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION)
}
seedIfEmpty()

function readTable(key) {
  return JSON.parse(localStorage.getItem(key) || '[]')
}
function writeTable(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}
function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

class ApiError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

// --- API genérica tipo REST, por "tabla" ---
export const api = {
  async list(table) {
    await delay()
    return readTable(DB_KEYS[table])
  },
  async get(table, id) {
    await delay()
    const item = readTable(DB_KEYS[table]).find((it) => it.id === id)
    if (!item) throw new ApiError(`Registro no encontrado en ${table}`, 404)
    return item
  },
  async create(table, payload) {
    await delay()
    const rows = readTable(DB_KEYS[table])
    const nuevo = { id: uid(table[0]), ...payload }
    rows.push(nuevo)
    writeTable(DB_KEYS[table], rows)
    return nuevo
  },
  async update(table, id, payload) {
    await delay()
    const rows = readTable(DB_KEYS[table])
    const idx = rows.findIndex((it) => it.id === id)
    if (idx === -1) throw new ApiError(`Registro no encontrado en ${table}`, 404)
    rows[idx] = { ...rows[idx], ...payload }
    writeTable(DB_KEYS[table], rows)
    return rows[idx]
  },
  async remove(table, id) {
    await delay()
    const rows = readTable(DB_KEYS[table])
    const filtrado = rows.filter((it) => it.id !== id)
    writeTable(DB_KEYS[table], filtrado)
    return true
  },
}

export { DB_KEYS, ApiError, delay, uid, readTable, writeTable }
