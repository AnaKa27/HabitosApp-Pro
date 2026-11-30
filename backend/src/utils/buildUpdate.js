// Construye y ejecuta un UPDATE dinámico sobre una tabla.
//  - Un campo con valor undefined no se modifica.
//  - Un campo "nullable" con null (o texto vacío) se limpia (queda en NULL).
//  - Un campo obligatorio con null o texto vacío se ignora (conserva su valor).
// Así el frontend puede borrar la descripción de un registro al editarlo.
const pool = require("../config/db");

async function updateById({ table, columns, nullable = [], returning, id, values }) {
  const sets = [];
  const params = [];

  for (const col of columns) {
    let v = values[col];
    if (v === undefined) continue;
    if (typeof v === "string" && v.trim() === "") v = null;
    if (v === null) {
      if (!nullable.includes(col)) continue;
    }
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  }

  params.push(id);
  const idPos = params.length;

  const sql = sets.length
    ? `UPDATE ${table} SET ${sets.join(", ")} WHERE id = $${idPos} RETURNING ${returning}`
    : `SELECT ${returning} FROM ${table} WHERE id = $${idPos}`;

  const { rows } = await pool.query(sql, params);
  return rows[0] || null;
}

module.exports = updateById;
