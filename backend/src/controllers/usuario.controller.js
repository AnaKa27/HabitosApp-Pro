// Gestión de usuarios (solo administrador). Contrato de la Tarea 4:
//  - éxito { data }, error { error }; nunca se devuelve password_hash.
//  - req.user = { id, rol } lo deja el middleware authenticate (P1).
const bcrypt = require("bcrypt");
const model = require("../models/usuario.model");
const handleDbError = require("../utils/handleDbError");

const ROLES = ["administrador", "nutricionista", "entrenador", "usuario"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt ignora lo que pase de 72 bytes
const NOMBRE_MAX = 100;
const EMAIL_MAX = 150;

const bcryptRounds = () => {
  const n = Number(process.env.BCRYPT_ROUNDS);
  return Number.isInteger(n) && n >= 4 && n <= 15 ? n : 10;
};

const isValidId = (id) => /^\d+$/.test(String(id)) && Number(id) > 0 && Number(id) <= 2147483647;
const esUnoMismo = (req) => String(req.user?.id) === String(req.params.id);

// Valida y normaliza nombre / email / activo. Devuelve { error } o { values }.
// Con parcial=true solo valida los campos presentes (PUT); si no, nombre y email son obligatorios.
function validarDatos(body, { parcial }) {
  const values = {};

  if (body.nombre !== undefined || !parcial) {
    if (typeof body.nombre !== "string" || !body.nombre.trim()) {
      return { error: "El campo 'nombre' es obligatorio y debe ser texto." };
    }
    if (body.nombre.trim().length > NOMBRE_MAX) {
      return { error: `El campo 'nombre' no puede superar ${NOMBRE_MAX} caracteres.` };
    }
    values.nombre = body.nombre.trim();
  }

  if (body.email !== undefined || !parcial) {
    if (typeof body.email !== "string" || !body.email.trim()) {
      return { error: "El campo 'email' es obligatorio y debe ser texto." };
    }
    const email = body.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > EMAIL_MAX) {
      return { error: "El campo 'email' no tiene un formato de correo válido." };
    }
    values.email = email;
  }

  if (body.activo !== undefined) {
    if (typeof body.activo !== "boolean") {
      return { error: "El campo 'activo' debe ser verdadero o falso." };
    }
    values.activo = body.activo;
  }

  return { values };
}

// El email repetido responde 409 (el resto de errores de BD los maneja handleDbError).
function manejarError(res, err) {
  if (err.code === "23505") {
    return res.status(409).json({ error: "Ya existe un usuario con ese correo electrónico." });
  }
  if (err.code === "23503") {
    return res.status(409).json({
      error: "El usuario tiene registros asociados y no se puede eliminar. Desactívelo en su lugar.",
    });
  }
  return handleDbError(res, err);
}

// GET /api/usuarios
const getAll = async (req, res) => {
  try {
    res.status(200).json({ data: await model.findAll() });
  } catch (err) {
    handleDbError(res, err);
  }
};

// GET /api/usuarios/:id
const getById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "El id debe ser un número entero." });
    const usuario = await model.findById(id);
    if (!usuario) return res.status(404).json({ error: `No existe un usuario con id ${id}.` });
    res.status(200).json({ data: usuario });
  } catch (err) {
    handleDbError(res, err);
  }
};

// POST /api/usuarios
const create = async (req, res) => {
  try {
    const body = req.body || {};
    const { error, values } = validarDatos(body, { parcial: false });
    if (error) return res.status(400).json({ error });

    if (typeof body.password !== "string" || body.password.length < PASSWORD_MIN) {
      return res.status(400).json({ error: `La contraseña es obligatoria y debe tener al menos ${PASSWORD_MIN} caracteres.` });
    }
    if (Buffer.byteLength(body.password, "utf8") > PASSWORD_MAX_BYTES) {
      return res.status(400).json({ error: `La contraseña no puede superar ${PASSWORD_MAX_BYTES} bytes.` });
    }
    if (!ROLES.includes(body.rol)) {
      return res.status(400).json({ error: `El campo 'rol' debe ser uno de: ${ROLES.join(", ")}.` });
    }

    const passwordHash = await bcrypt.hash(body.password, bcryptRounds());
    const nuevo = await model.create({ ...values, passwordHash, rol: body.rol });
    res.status(201).json({ data: nuevo });
  } catch (err) {
    manejarError(res, err);
  }
};

// PUT /api/usuarios/:id  (nombre, email, activo; el rol va por PATCH /:id/rol)
const update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "El id debe ser un número entero." });

    const body = req.body || {};
    if (body.password !== undefined) {
      return res.status(400).json({ error: "La contraseña no se modifica desde este endpoint." });
    }
    if (body.rol !== undefined) {
      return res.status(400).json({ error: "El rol se cambia con PATCH /api/usuarios/:id/rol." });
    }
    if (body.nombre === undefined && body.email === undefined && body.activo === undefined) {
      return res.status(400).json({ error: "Debe enviar al menos un campo para actualizar (nombre, email o activo)." });
    }

    const { error, values } = validarDatos(body, { parcial: true });
    if (error) return res.status(400).json({ error });

    // Un administrador no puede desactivar su propia cuenta (se quedaría sin acceso).
    if (esUnoMismo(req) && values.activo === false) {
      return res.status(400).json({ error: "No puede desactivar su propia cuenta." });
    }

    const actualizado = await model.update(id, values);
    if (!actualizado) return res.status(404).json({ error: `No existe un usuario con id ${id}.` });

    // Si se desactivó, se cierran sus sesiones abiertas.
    if (values.activo === false) await model.revokeRefreshTokens(id);

    res.status(200).json({ data: actualizado });
  } catch (err) {
    manejarError(res, err);
  }
};

// PATCH /api/usuarios/:id/rol
const updateRol = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "El id debe ser un número entero." });

    const { rol } = req.body || {};
    if (!ROLES.includes(rol)) {
      return res.status(400).json({ error: `El campo 'rol' debe ser uno de: ${ROLES.join(", ")}.` });
    }
    // Evita que el sistema se quede sin administradores.
    if (esUnoMismo(req)) {
      return res.status(400).json({ error: "No puede cambiar su propio rol." });
    }

    const actualizado = await model.updateRol(id, rol);
    if (!actualizado) return res.status(404).json({ error: `No existe un usuario con id ${id}.` });
    res.status(200).json({ data: actualizado });
  } catch (err) {
    manejarError(res, err);
  }
};

// DELETE /api/usuarios/:id
const remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "El id debe ser un número entero." });

    if (esUnoMismo(req)) {
      return res.status(400).json({ error: "No puede eliminar su propia cuenta." });
    }

    const eliminado = await model.remove(id);
    if (!eliminado) return res.status(404).json({ error: `No existe un usuario con id ${id}.` });
    res.status(200).json({ data: { mensaje: `Usuario ${id} eliminado correctamente.` } });
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = { getAll, getById, create, update, updateRol, remove };
