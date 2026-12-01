// Capa de modelo: consultas SQL parametrizadas sobre habitos.
const pool = require("../config/db");
const updateById = require("../utils/buildUpdate");

const COLUMNS = `id, categoria_id, nombre, descripcion, unidad_medida,
                 meta_diaria_sugerida, es_predefinido, activo, created_at`;

// Verifica que la categoría exista (llave foránea habitos.categoria_id -> categorias_habito.id)
const categoriaExists = async (categoriaId) => {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM categorias_habito WHERE id = $1",
    [categoriaId]
  );
  return rowCount > 0;
};

const findAll = async () => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM habitos ORDER BY id`
  );
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM habitos WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

const create = async ({
  categoria_id,
  nombre,
  descripcion,
  unidad_medida,
  meta_diaria_sugerida,
  es_predefinido,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO habitos (categoria_id, nombre, descripcion, unidad_medida, meta_diaria_sugerida, es_predefinido)
     VALUES ($1, $2, $3, COALESCE($4, 'veces'), COALESCE($5, 1), COALESCE($6, FALSE))
     RETURNING ${COLUMNS}`,
    [
      categoria_id,
      nombre,
      descripcion || null,
      unidad_medida || null,
      meta_diaria_sugerida ?? null,
      es_predefinido ?? null,
    ]
  );
  return rows[0];
};

const update = (id, values) =>
  updateById({
    table: "habitos",
    columns: ["categoria_id", "nombre", "descripcion", "unidad_medida", "meta_diaria_sugerida", "es_predefinido", "activo"],
    nullable: ["descripcion"],
    returning: COLUMNS,
    id,
    values,
  });

const remove = async (id) => {
  const { rowCount } = await pool.query("DELETE FROM habitos WHERE id = $1", [id]);
  return rowCount > 0;
};

module.exports = { categoriaExists, findAll, findById, create, update, remove };
