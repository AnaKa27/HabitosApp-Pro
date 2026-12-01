const pool = require("../config/db");

// Datos públicos de un usuario (nunca incluye password_hash).
const COLUMNAS_PUBLICAS = "id, nombre, email, rol, activo";

// Para el login: incluye password_hash, que solo se usa dentro del servidor.
const findByEmailConClave = async (email) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNAS_PUBLICAS}, password_hash FROM usuarios WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  return rows[0];
};

const findById = async (id) => {
  const { rows } = await pool.query(`SELECT ${COLUMNAS_PUBLICAS} FROM usuarios WHERE id = $1`, [id]);
  return rows[0];
};

const guardarRefreshToken = async ({ usuarioId, tokenHash, expiresAt }) => {
  await pool.query(
    "INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at) VALUES ($1, $2, $3)",
    [usuarioId, tokenHash, expiresAt]
  );
};

const findRefreshToken = async (tokenHash) => {
  const { rows } = await pool.query(
    "SELECT id, usuario_id, expires_at, revoked FROM refresh_tokens WHERE token_hash = $1",
    [tokenHash]
  );
  return rows[0];
};

// Marca como revocado; devuelve true solo si el token existía, era del usuario y seguía vigente.
const revocarRefreshToken = async (tokenHash, usuarioId = null) => {
  const { rowCount } = await pool.query(
    `UPDATE refresh_tokens SET revoked = TRUE
      WHERE token_hash = $1 AND revoked = FALSE AND ($2::int IS NULL OR usuario_id = $2)`,
    [tokenHash, usuarioId]
  );
  return rowCount > 0;
};

module.exports = {
  findByEmailConClave,
  findById,
  guardarRefreshToken,
  findRefreshToken,
  revocarRefreshToken,
};
