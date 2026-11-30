-- =====================================================================
--  HabitosApp Pro - Tarea 4
--  04_datos_prueba.sql: un usuario de prueba por cada rol (responsable: P2).
--
--  Requisitos: haber ejecutado antes 01_auth.sql (tabla usuarios).
--  Uso:  psql -d habitosapp_tarea2 -f database/tarea4/04_datos_prueba.sql
--
--  Las claves están guardadas hasheadas con bcrypt (10 rondas); aquí se
--  documentan en texto claro SOLO porque son datos de demostración:
--
--    administrador  admin.demo@habitos.test     Admin123*
--    nutricionista  nutricionista@habitos.test  Nutri123*
--    entrenador     entrenador@habitos.test     Entrena123*
--    usuario        usuario@habitos.test        Usuario123*
--
--  Es idempotente: si el correo ya existe no se duplica ni se modifica.
--  No reemplaza al primer administrador real (npm run seed:admin).
-- =====================================================================

INSERT INTO usuarios (nombre, email, password_hash, rol, activo) VALUES
  ('Admin Demo', 'admin.demo@habitos.test', '$2b$10$ICyeKYceoQN1rCTxniBevORg3IZFOzJIK5MUmN43aHAJ9jOHZ370K', 'administrador', TRUE),
  ('Nina Nutricionista', 'nutricionista@habitos.test', '$2b$10$IBPMy/EiIFNLACFyv8or/.xryZ995u2T1XAh6V6CEAGV31fkf3y4W', 'nutricionista', TRUE),
  ('Enzo Entrenador', 'entrenador@habitos.test', '$2b$10$cNM1zVbHNscLax5suTYnyeBwYJcapkuSmIjQdyIG5ZWy7qry2Ws/C', 'entrenador', TRUE),
  ('Uma Usuaria', 'usuario@habitos.test', '$2b$10$uOjL0bphKiSnNphjYuZrUee1.G26tOVg4N4OmTLBuYsnT4IO2ZokK', 'usuario', TRUE)
ON CONFLICT (email) DO NOTHING;
