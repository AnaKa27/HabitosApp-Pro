const { verificarAccessToken } = require("../utils/tokens");

// authenticate: exige un access token válido en "Authorization: Bearer <token>".
//  - Sin token, token inválido, vencido o de tipo refresh  -> 401.
//  - Token vencido: la respuesta incluye codigo "TOKEN_EXPIRED" para que el
//    frontend sepa que debe renovarlo con el refresh token.
// Si todo está bien deja req.user = { id, rol } y continúa.
function authenticate(req, res, next) {
  const cabecera = req.headers.authorization || "";
  const [esquema, token] = cabecera.split(" ");

  if (esquema !== "Bearer" || !token) {
    return res.status(401).json({ error: "Debe iniciar sesión para acceder a este recurso." });
  }

  let payload;
  try {
    payload = verificarAccessToken(token);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "El token de acceso expiró.", codigo: "TOKEN_EXPIRED" });
    }
    return res.status(401).json({ error: "Token de acceso inválido." });
  }

  // Un refresh token no puede usarse como access token.
  if (payload.tipo !== "access") {
    return res.status(401).json({ error: "Token de acceso inválido." });
  }

  req.user = { id: Number(payload.sub), rol: payload.rol };
  next();
}

// authorizeRoles("administrador", ...): deja pasar solo a los roles indicados.
// Debe usarse después de authenticate. Rol no autorizado -> 403.
function authorizeRoles(...roles) {
  const permitidos = roles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Debe iniciar sesión para acceder a este recurso." });
    }
    if (!permitidos.includes(req.user.rol)) {
      return res.status(403).json({ error: "No tiene permisos para realizar esta acción." });
    }
    next();
  };
}

module.exports = { authenticate, authorizeRoles };
