// Traduce los errores más comunes de PostgreSQL (por código SQLSTATE) a una
// respuesta HTTP con el código de estado adecuado. Se usa en los catch de
// todos los controladores para no repetir esta lógica.
function handleDbError(res, err) {
  console.error(err);

  // 23505 = unique_violation, 23503 = foreign_key_violation, 23514 = check_violation
  // 22003 = numeric_value_out_of_range, 22001 = string_data_right_truncation,
  // 22P02 = invalid_text_representation
  if (["23505", "23503", "23514", "22003", "22001", "22P02"].includes(err.code)) {
    const mensajes = {
      23505: "Ya existe un registro con ese valor único (nombre duplicado).",
      23503: "La operación viola una relación con otra tabla (llave foránea inválida o registro en uso).",
      23514: "El valor enviado no cumple una restricción de validación.",
      22003: "Un valor numérico está fuera del rango permitido.",
      22001: "Un texto supera la longitud máxima permitida.",
      "22P02": "Uno de los valores enviados tiene un formato inválido.",
    };
    return res.status(400).json({ error: mensajes[err.code], detalle: err.detail });
  }

  return res.status(500).json({ error: "Error interno del servidor." });
}

module.exports = handleDbError;
