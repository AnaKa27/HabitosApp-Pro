require("dotenv").config();
const { validarConfigAuth } = require("./src/config/auth");

// Si faltan los secretos JWT, el servidor no arranca (evita correr sin seguridad).
try {
  validarConfigAuth();
} catch (err) {
  console.error(`\n[Configuración] ${err.message}\n`);
  process.exit(1);
}

const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API de HabitosApp Pro escuchando en http://localhost:${PORT}`);
});
