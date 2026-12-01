-- =====================================================================
--  HabitosApp Pro - Tarea 4
--  01_auth.sql: tablas de autenticación (usuarios y refresh_tokens)
--
--  Se ejecuta DESPUÉS de database/tarea2_schema.sql, sobre la misma base:
--    psql -d habitosapp_tarea2 -f database/tarea4/01_auth.sql
-- =====================================================================

-- Para reiniciar (¡borra los usuarios y sus sesiones!):
-- DROP TABLE IF EXISTS refresh_tokens, usuarios CASCADE;

-- ---------------------------------------------------------------------
-- Tabla: usuarios
--   password_hash guarda SOLO el hash de bcrypt; nunca la contraseña.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id             SERIAL PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL,
  password_hash  VARCHAR(100) NOT NULL,
  rol            VARCHAR(20)  NOT NULL,
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_usuario_rol CHECK (rol IN ('administrador', 'nutricionista', 'entrenador', 'usuario'))
);

-- Correo único sin distinguir mayúsculas de minúsculas.
CREATE UNIQUE INDEX uq_usuarios_email ON usuarios (LOWER(email));

-- ---------------------------------------------------------------------
-- Tabla: refresh_tokens
--   Guarda el hash SHA-256 de cada refresh token emitido (no el token).
-- ---------------------------------------------------------------------
CREATE TABLE refresh_tokens (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER      NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token_hash  CHAR(64)     NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ  NOT NULL,
  revoked     BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_usuario ON refresh_tokens(usuario_id);
