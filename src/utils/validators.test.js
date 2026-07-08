// Suite de pruebas unitarias de arranque (automatización) sobre las
// funciones puras de src/utils/validators.js. Ejecutar con: npm run test
//
// Sirve como punto de partida para el Anexo 4 (Repositorio de Scripts de
// Automatización) del informe del proyecto: ya cubre varios de los valores
// límite trabajados en la Semana 5 del sílabo. Se espera que cada equipo
// lo extienda con más casos (y, si su arquitectura lo permite, con pruebas
// sobre la capa de servicios).
import { describe, it, expect } from 'vitest'
import {
  isValidEmail,
  isValidPassword,
  isValidPhone,
  isValidRangoFechas,
  isFechaFutura,
  isValidCapacidad,
  isValidPrecio,
  calcularNoches,
  formatearFecha,
} from './validators.js'

describe('isValidEmail', () => {
  it('acepta un correo con formato válido', () => {
    expect(isValidEmail('estudiante@correo.com')).toBe(true)
  })
  it('rechaza un correo sin arroba', () => {
    expect(isValidEmail('estudiante-correo.com')).toBe(false)
  })
  it('rechaza un correo sin dominio', () => {
    expect(isValidEmail('estudiante@')).toBe(false)
  })
  it('rechaza vacío', () => {
    expect(isValidEmail('')).toBe(false)
  })
})

describe('isValidPassword (regla: mínimo 8 caracteres, 1 mayúscula, 1 número)', () => {
  it('acepta una contraseña de exactamente 8 caracteres que cumple la regla', () => {
    expect(isValidPassword('Abcdefg1')).toBe(true)
  })
  it('rechaza una contraseña de 7 caracteres (valor límite)', () => {
    expect(isValidPassword('Abcdef1')).toBe(false)
  })
  it('rechaza una contraseña de 6 caracteres (valor límite)', () => {
    expect(isValidPassword('Abcde1')).toBe(false)
  })
  it('rechaza una contraseña sin mayúscula', () => {
    expect(isValidPassword('abcdefg1')).toBe(false)
  })
  it('rechaza una contraseña sin número', () => {
    expect(isValidPassword('Abcdefgh')).toBe(false)
  })
})

describe('isValidPhone (regla: 9 dígitos)', () => {
  it('acepta 9 dígitos', () => {
    expect(isValidPhone('987654321')).toBe(true)
  })
  it('rechaza 8 dígitos', () => {
    expect(isValidPhone('98765432')).toBe(false)
  })
  it('rechaza letras', () => {
    expect(isValidPhone('98765432a')).toBe(false)
  })
})

describe('isValidRangoFechas (regla: fechaFin debe ser POSTERIOR a fechaInicio)', () => {
  it('acepta un rango válido de varios días', () => {
    expect(isValidRangoFechas('2026-08-10', '2026-08-12')).toBe(true)
  })
  it('rechaza cuando fechaFin es igual a fechaInicio (valor límite: 0 noches)', () => {
    expect(isValidRangoFechas('2026-08-10', '2026-08-10')).toBe(false)
  })
  it('rechaza cuando fechaFin es anterior a fechaInicio', () => {
    expect(isValidRangoFechas('2026-08-10', '2026-08-05')).toBe(false)
  })
})

describe('isValidCapacidad (regla: entre 1 y 10 huéspedes)', () => {
  it('acepta el límite inferior (1)', () => {
    expect(isValidCapacidad(1)).toBe(true)
  })
  it('acepta el límite superior (10)', () => {
    expect(isValidCapacidad(10)).toBe(true)
  })
  it('rechaza 0 (valor límite)', () => {
    expect(isValidCapacidad(0)).toBe(false)
  })
  it('rechaza 11 (fuera de rango)', () => {
    expect(isValidCapacidad(11)).toBe(false)
  })
})

describe('isValidPrecio (regla: mayor a 0)', () => {
  it('acepta un precio positivo', () => {
    expect(isValidPrecio(120)).toBe(true)
  })
  it('rechaza 0', () => {
    expect(isValidPrecio(0)).toBe(false)
  })
  it('rechaza negativos', () => {
    expect(isValidPrecio(-10)).toBe(false)
  })
})

describe('calcularNoches', () => {
  it('calcula correctamente 3 noches', () => {
    expect(calcularNoches('2026-08-10', '2026-08-13')).toBe(3)
  })
})

describe('formatearFecha (regla: debe mostrarse día/mes/año)', () => {
  it('formatea 2026-08-05 como 05/08/2026', () => {
    expect(formatearFecha('2026-08-05')).toBe('05/08/2026')
  })
})
