// Crea el PRIMER administrador del sistema.
//   npm run seed:admin
// Lee SEED_ADMIN_NOMBRE, SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD de backend/.env,
// cifra la clave con bcrypt y la inserta. Si el correo ya existe, no hace nada.
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const { config } = require("../src/config/auth");

async function main() {
  const nombre = (process.env.SEED_ADMIN_NOMBRE || "Administrador").trim();
  const email = (process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "";

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error("Defina un SEED_ADMIN_EMAIL válido en backend/.env.");
  }
  if (password.length < 8) {
    throw new Error("Defina SEED_ADMIN_PASSWORD (mínimo 8 caracteres) en backend/.env.");
  }

  const existente = await pool.query("SELECT id, rol FROM usuarios WHERE LOWER(email) = $1", [email]);
  if (existente.rowCount > 0) {
    console.log(`Ya existe un usuario con el correo ${email} (rol ${existente.rows[0].rol}). No se creó nada.`);
    return;
  }

  const hash = await bcrypt.hash(password, config.bcryptRounds);
  await pool.query(
    "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, 'administrador')",
    [nombre, email, hash]
  );
  console.log(`Administrador creado: ${email}`);
}

main()
  .catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
