// Configuración de autenticación: lee de las variables de entorno los secretos
// y tiempos de vigencia de los tokens JWT y las rondas de bcrypt.
// Nada de esto está escrito en el código fuente (ver backend/.env.example).
require("dotenv").config();

const config = {
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  refreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
};

// Se llama al arrancar el servidor: si falta algún secreto, el API no inicia.
function validarConfigAuth() {
  const faltan = [];
  if (!config.accessSecret) faltan.push("JWT_ACCESS_SECRET");
  if (!config.refreshSecret) faltan.push("JWT_REFRESH_SECRET");
  if (faltan.length > 0) {
    throw new Error(
      `Falta configurar en backend/.env: ${faltan.join(", ")}. Copie .env.example como .env y complete los valores.`
    );
  }
  if (config.accessSecret === config.refreshSecret) {
    throw new Error("JWT_ACCESS_SECRET y JWT_REFRESH_SECRET deben ser distintos.");
  }
}

module.exports = { config, validarConfigAuth };
