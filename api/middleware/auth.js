// Autenticación SIMPLIFICADA para fines académicos: en vez de JWT/sesiones,
// el rol y el id del usuario que hace la petición se envían en cabeceras
// HTTP. Esto NO es un patrón de seguridad real (no hay verificación
// criptográfica de identidad) — es un atajo deliberado para que el foco de
// las pruebas de API esté en la lógica de negocio y el control de acceso
// por rol, no en implementar JWT desde cero.
//
// Cabeceras esperadas:
//   x-user-role: admin | recepcionista | cliente
//   x-user-id:   id del usuario (obligatorio si x-user-role = cliente)

function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    const rol = req.header('x-user-role')
    if (!rol) {
      return res.status(401).json({ error: 'Falta la cabecera x-user-role.' })
    }
    if (!rolesPermitidos.includes(rol)) {
      return res.status(403).json({ error: `El rol "${rol}" no tiene permiso para esta operación.` })
    }
    req.userRole = rol
    req.userId = req.header('x-user-id') || null
    next()
  }
}

module.exports = { requireRole }
