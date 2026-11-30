// Capa de modelo: consultas SQL parametrizadas sobre usuarios.
// IMPORTANTE: ningún SELECT/RETURNING incluye password_hash (solo se escribe).
const pool = require("../config/db");
const updateById = require("../utils/buildUpdate");

const COLUMNS = `id, nombre, email, rol, activo, created_at`;

const findAll = async () => {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM usuarios ORDER BY id`);
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM usuarios WHERE id = $1`, [id]);
  return rows[0] || null;
};

const create = async ({ nombre, email, passwordHash, rol, activo }) => {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, activo)
     VALUES ($1, $2, $3, $4, COALESCE($5, TRUE))
     RETURNING ${COLUMNS}`,
    [nombre, email, passwordHash, rol, activo ?? null]
  );
  return rows[0];
};

// PUT: solo nombre, email y activo (el rol se cambia con updateRol).
const update = (id, values) =>
  updateById({
    table: "usuarios",
    columns: ["nombre", "email", "activo"],
    nullable: [],
    returning: COLUMNS,
    id,
    values,
  });

const updateRol = async (id, rol) => {
  const { rows } = await pool.query(
    `UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
    [rol, id]
  );
  return rows[0] || null;
};

// Invalida todas las sesiones de un usuario (se usa al desactivarlo).
const revokeRefreshTokens = async (usuarioId) => {
  await pool.query(
    "UPDATE refresh_tokens SET revoked = TRUE WHERE usuario_id = $1 AND revoked = FALSE",
    [usuarioId]
  );
};

const remove = async (id) => {
  const { rowCount } = await pool.query("DELETE FROM usuarios WHERE id = $1", [id]);
  return rowCount > 0;
};

module.exports = { findAll, findById, create, update, updateRol, revokeRefreshTokens, remove };
