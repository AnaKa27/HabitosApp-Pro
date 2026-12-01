-- =====================================================================
--  HabitosApp Pro - Tarea 4
--  03_registros_habito.sql: seguimiento de hábitos del rol "usuario"
--
--  Requiere 01_auth.sql (usuarios) y tarea2_schema.sql (habitos):
--    psql -d habitosapp_tarea2 -f database/tarea4/03_registros_habito.sql
-- =====================================================================

-- DROP TABLE IF EXISTS registros_habito;

CREATE TABLE registros_habito (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER       NOT NULL REFERENCES usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE,
  habito_id   INTEGER       NOT NULL REFERENCES habitos(id)  ON UPDATE CASCADE ON DELETE RESTRICT,
  fecha       DATE          NOT NULL DEFAULT CURRENT_DATE,
  cantidad    NUMERIC(8,2)  NOT NULL,
  nota        VARCHAR(255),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_registro_cantidad CHECK (cantidad > 0)
);

CREATE INDEX idx_registros_usuario_fecha ON registros_habito(usuario_id, fecha);
