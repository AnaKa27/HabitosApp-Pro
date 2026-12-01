// Crea usuarios de prueba (uno por rol que no sea administrador) para poder
// probar y grabar la demostración. Es opcional y no duplica cuentas existentes.
//   npm run seed:demo
// Todas comparten la clave SEED_DEMO_PASSWORD de backend/.env.
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const { config } = require("../src/config/auth");

const CUENTAS = [
  { nombre: "Nutricionista de prueba", email: "nutricionista@habitosapp.local", rol: "nutricionista" },
  { nombre: "Entrenador de prueba", email: "entrenador@habitosapp.local", rol: "entrenador" },
  { nombre: "Usuario de prueba", email: "usuario@habitosapp.local", rol: "usuario" },
];

async function main() {
  const password = process.env.SEED_DEMO_PASSWORD || "";
  if (password.length < 8) {
    throw new Error("Defina SEED_DEMO_PASSWORD (mínimo 8 caracteres) en backend/.env.");
  }
  const hash = await bcrypt.hash(password, config.bcryptRounds);

  for (const c of CUENTAS) {
    const r = await pool.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, $4)
       ON CONFLICT (LOWER(email)) DO NOTHING`,
      [c.nombre, c.email, hash, c.rol]
    );
    console.log(`${r.rowCount ? "Creado " : "Ya existe"}: ${c.email} (${c.rol})`);
  }
}

main()
  .catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
