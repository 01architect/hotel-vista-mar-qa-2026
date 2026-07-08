# Hotel Vista Mar — Sistema de Reservas (versión de práctica)

Sistema web de gestión de reservas de hotel construido con **React + Vite**,
desarrollado para el proyecto ABP de la unidad didáctica **Prueba y Calidad
de Software** (Programa de Desarrollo de Sistemas de Información).

Esta es la versión que tu equipo debe **auditar**: planificar pruebas,
diseñar casos de prueba, ejecutar pruebas manuales y/o automatizadas,
reportar defectos y calcular métricas de calidad (ISO/IEC 25000).

## Tecnologías

- React 18 + React Router 6
- Vite 5
- CSS plano (sin frameworks de UI)
- Persistencia simulada en `localStorage` (capa `src/services/*` que imita
  llamadas HTTP asíncronas con latencia, útil para practicar pruebas de
  caja blanca sobre la lógica de negocio).

## Instalación y ejecución

Requisitos: Node.js 18 o superior.

```bash
npm install
npm run dev
```

Abre el navegador en la URL que indique la terminal (normalmente
`http://localhost:5173`).

Para generar una build de producción:

```bash
npm run build
npm run preview
```

## Cuentas de prueba

| Rol            | Correo                          | Contraseña |
|----------------|----------------------------------|------------|
| Administrador  | admin@hotelvistamar.com         | Admin123   |
| Recepcionista  | recepcion@hotelvistamar.com     | Recep123   |
| Cliente        | cliente@correo.com              | Cliente123 |

También puedes registrar cuentas nuevas desde "Regístrate aquí" en el login.

## Módulos del sistema

- **Autenticación**: login, registro, recuperación de contraseña (flujo
  simulado sin servidor de correo — el enlace se muestra en pantalla) y
  cambio de contraseña desde el perfil.
- **Habitaciones**: CRUD de habitaciones (número, tipo, precio, capacidad,
  estado, piso, descripción).
- **Reservas**: creación de reservas con selección de habitación, rango de
  fechas, número de huéspedes y servicios adicionales; gestión de estados
  (pendiente, confirmada, cancelada, completada).
- **Servicios adicionales**: CRUD de servicios (spa, restaurante,
  transporte, lavandería, etc.).
- **Clientes**: gestión de clientes (solo administrador/recepcionista).
- **Perfil**: edición de datos personales y cambio de contraseña.
- **Roles**: `admin`, `recepcionista` y `cliente`, cada uno con permisos
  distintos sobre los módulos anteriores.

## Para tu informe de proyecto

Al reiniciar los datos de fábrica desde el navegador, borra el
`localStorage` del sitio (herramientas de desarrollador → Application →
Local Storage) o usa una ventana de incógnito.

Recuerda alinear tu plan de pruebas, casos de prueba, reporte de defectos
y dictamen de calidad final con la estructura del informe entregado por
el docente (Plan de pruebas → Casos de prueba → Gestión de defectos →
Métricas ISO/IEC 25000 → Dictamen Go/No-Go).

## Alcance y supuestos (leer antes de reportar defectos)

Este sistema es una maqueta funcional pensada para practicar QA, no un
producto en producción. Algunas cosas son **simplificaciones intencionales**
y **no deben reportarse como defectos**:

- **No hay backend/servidor real ni base de datos.** Los datos (usuarios,
  habitaciones, reservas, servicios) se guardan en el `localStorage` del
  navegador. Cada navegador / perfil / equipo tiene su propia copia de los
  datos, completamente aislada de los demás.
- **No se envían correos reales.** El flujo de "Recuperar contraseña" simula
  el envío mostrando el enlace de recuperación directamente en pantalla, en
  vez de llegar a una bandeja de entrada.
- **Los precios están en soles (S/) ficticios**, no hay pasarela de pago.

Si tu equipo quiere practicar pruebas de API (Postman / Thunder Client),
revisa la carpeta `api/`, que sí expone una API HTTP real — ver la sección
"Pruebas de API" más abajo.

### Aislamiento de datos entre equipos

Como los datos viven en el `localStorage` del navegador, si dos personas
prueban en el mismo equipo y perfil de navegador van a pisarse los datos
(ej. una reserva que creó un compañero puede desaparecer o cambiar de
estado sin que tú la hayas tocado). Recomendaciones:

- Usa un perfil de Chrome/Edge distinto por integrante del equipo, o
- Usa modo incógnito/privado para pruebas puntuales, o
- Si necesitas reiniciar los datos de fábrica: abre las herramientas de
  desarrollador del navegador (F12) → pestaña "Application"/"Aplicación" →
  "Local Storage" → borra las claves que empiezan con `hvm_` → recarga la
  página.

> El sistema detecta automáticamente cuándo cambian los datos de
> ejemplo (por una actualización del proyecto) y se reinicia solo en ese
> caso — no necesitas borrar `localStorage` a mano después de actualizar
> los archivos. El borrado manual de arriba solo es necesario si quieres
> reiniciar tus propias pruebas dentro de la misma versión.

## Pruebas de API (Postman / Thunder Client)

Además de la interfaz web, el sistema incluye una **API REST real** en la
carpeta `api/` (Node + Express, puerto 4000), pensada específicamente para
practicar pruebas de integración de APIs con Postman o Thunder Client, tal
como lo pide el sílabo (semanas 7 y 12).

### 1. Levantar la API

```bash
cd api
npm install
npm start
```

Verifica que quedó arriba entrando a `http://localhost:4000/api/health`
(debe responder `{"ok":true, ...}`). Déjala corriendo en una terminal
aparte mientras haces las pruebas.

> Nota: la API usa una base de datos **en memoria** — se reinicia con los
> datos de ejemplo cada vez que detienes y vuelves a ejecutar `npm start`.
> Es independiente del sistema web (que usa `localStorage`); son dos
> superficies de prueba distintas sobre las mismas reglas de negocio.

### 2. Autenticación simplificada de la API

Para no complicar el ejercicio con JWT/sesiones, la API identifica al
usuario mediante dos cabeceras HTTP que tú mismo defines en cada petición:

| Cabecera | Valores | Cuándo se usa |
|---|---|---|
| `x-user-role` | `admin`, `recepcionista` o `cliente` | Rutas que requieren rol (crear/editar/eliminar habitaciones, servicios, clientes, ver lista de clientes) |
| `x-user-id` | id del usuario, ej. `u-3` | Al listar reservas como `cliente` (filtra solo las suyas) |

Esto es intencionalmente simple — no es un patrón de autenticación real —
pero permite probar a fondo el **control de acceso por rol**, que sí es un
tema evaluable del curso.

### 3. Endpoints disponibles

Base URL: `http://localhost:4000`

| Método | Ruta | Rol requerido |
|---|---|---|
| GET | `/api/health` | Ninguno |
| POST | `/api/auth/login` | Ninguno |
| POST | `/api/auth/register` | Ninguno |
| POST | `/api/auth/forgot-password` | Ninguno |
| POST | `/api/auth/reset-password` | Ninguno |
| GET | `/api/habitaciones` | Ninguno |
| GET | `/api/habitaciones/:id` | Ninguno |
| POST / PUT / DELETE | `/api/habitaciones` | admin, recepcionista |
| GET | `/api/servicios` | Ninguno |
| POST / PUT / DELETE | `/api/servicios` | admin, recepcionista |
| GET / POST / PUT / DELETE | `/api/clientes` | admin, recepcionista |
| GET | `/api/reservas` | cliente (solo las suyas, requiere `x-user-id`) o admin/recepcionista (todas) |
| POST | `/api/reservas` | Ninguno (simula que el propio cliente reserva) |
| PATCH | `/api/reservas/:id/estado` | Ninguno |
| DELETE | `/api/reservas/:id` | admin, recepcionista |
| GET | `/api/reportes/resumen` | Ninguno |

### 4. Importar la colección en Thunder Client o Postman

En la carpeta `api/` se incluyen dos archivos listos para importar:
`Hotel-VistaMar.postman_collection.json` (35 peticiones organizadas en 7
carpetas, con la variable `{{baseUrl}}`) y
`Hotel-VistaMar.postman_environment.json`.

**Importante — verificado en la documentación oficial de Thunder Client:**
la función de **importar colecciones es exclusiva de la versión de pago**
("Thunder Client Pro"). Si tu equipo solo tiene la versión gratuita, no vas
a poder usar el botón "Import" con estos archivos JSON. Opciones:

- **Si alguien del equipo tiene Thunder Client Pro (o pueden activar la
  prueba gratuita):** Barra lateral → pestaña "Collections" → ícono de menú
  (⋮) → "Import" → selecciona `Hotel-VistaMar.postman_collection.json`.
- **Alternativa recomendada sin costo — usar Postman de escritorio/web**
  (gratis para esto): en Postman, "Import" → selecciona el mismo archivo.
  Postman no tiene esta restricción.
- **Alternativa sin instalar nada nuevo — crear las peticiones a mano en
  Thunder Client (gratis):** la tabla de la sección 3 tiene todo lo que
  necesitas (método, ruta, rol). En Thunder Client: botón "New Request" →
  pega la URL (ej. `http://localhost:4000/api/habitaciones`) → elige el
  método → en la pestaña "Headers" agrega `x-user-role` si aplica → en
  "Body" (JSON) pega el payload. Guárdalo en una colección nueva para
  reutilizarlo. Son ~10-15 minutos para armar las peticiones principales.

### 5. Qué probar

Usa las técnicas del sílabo también aquí: valores límite en los payloads
(contraseñas de 7/8 caracteres, capacidad 0/1, fechas iguales), partición
de equivalencia (roles válidos vs. inválidos en `x-user-role`), y
verificación de códigos de estado HTTP (200/201 vs. 400/401/403/404/409)
además del cuerpo de la respuesta. Cada petición de la colección incluye
en su descripción la regla de negocio que debe cumplirse — úsala como
oráculo de prueba (resultado esperado) al comparar contra lo que la API
realmente responde.

## Pruebas automatizadas (Vitest) — punto de partida

El proyecto incluye un pequeño conjunto de **pruebas unitarias
automatizadas** en `src/utils/validators.test.js`, usando
[Vitest](https://vitest.dev/) (compatible con la sintaxis de Jest, ya
integrado con Vite).

### Ejecutar las pruebas

```bash
npm install
npm run test
```

Esto corre 24 pruebas sobre las funciones de validación (`validators.js`):
formato de correo, reglas de contraseña, teléfono, rango de fechas,
capacidad, precio y formato de fecha — cubriendo varios de los valores
límite trabajados en la Semana 5 del sílabo (Técnicas de Diseño de
Pruebas: Caja Negra).

**Algunas de estas pruebas pueden fallar.** Eso es intencional: un test
en rojo (`FAIL`) es evidencia automatizada de un defecto — igual de válida
para tu Anexo 4 (Repositorio de Scripts de Automatización) que un caso de
prueba manual con capturas de pantalla. Si te sale algún `FAIL`, léelo con
atención: te dice exactamente qué función, con qué entrada, esperaba qué
resultado y obtuvo cuál. Repórtalo como defecto en tu Anexo 3 igual que
cualquier otro hallazgo.

### Cómo extenderlo

Este archivo es un punto de partida, no una suite completa. Se
recomienda que cada equipo agregue:

- Más casos de valores límite y partición de equivalencia sobre las
  mismas funciones (ej. contraseñas con espacios, capacidades negativas
  o decimales, fechas con formato inválido).
- Pruebas sobre la capa de servicios (`src/services/*.js`), que sí
  contienen lógica de negocio más compleja (cálculo de totales,
  disponibilidad de habitaciones, cambios de estado). Como esos módulos
  usan `localStorage`, necesitarás configurar el entorno `jsdom` en
  Vitest (`environment: 'jsdom'` en `vite.config.js`) y limpiar el
  almacenamiento entre pruebas con `beforeEach`.
