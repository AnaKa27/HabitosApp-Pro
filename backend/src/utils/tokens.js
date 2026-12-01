// Creación y verificación de tokens JWT.
//  - Access token:  { sub, rol, tipo: "access" }  firmado con JWT_ACCESS_SECRET.
//  - Refresh token: { sub, tipo: "refresh", jti } firmado con JWT_REFRESH_SECRET.
// Los dos usan secretos distintos, así un refresh token nunca valida como access.
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { config } = require("../config/auth");

function firmarAccessToken(usuario) {
  return jwt.sign({ sub: usuario.id, rol: usuario.rol, tipo: "access" }, config.accessSecret, {
    expiresIn: config.accessExpires,
  });
}

function firmarRefreshToken(usuario) {
  return jwt.sign({ sub: usuario.id, tipo: "refresh", jti: crypto.randomUUID() }, config.refreshSecret, {
    expiresIn: config.refreshExpires,
  });
}

// Lanza TokenExpiredError / JsonWebTokenError si el token no es válido.
function verificarAccessToken(token) {
  return jwt.verify(token, config.accessSecret);
}

function verificarRefreshToken(token) {
  return jwt.verify(token, config.refreshSecret);
}

// En la base de datos el refresh token se guarda como hash SHA-256 (nunca completo).
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Fecha de vencimiento (Date) leída del propio token.
function fechaExpiracion(token) {
  const { exp } = jwt.decode(token);
  return new Date(exp * 1000);
}

module.exports = {
  firmarAccessToken,
  firmarRefreshToken,
  verificarAccessToken,
  verificarRefreshToken,
  hashToken,
  fechaExpiracion,
};
