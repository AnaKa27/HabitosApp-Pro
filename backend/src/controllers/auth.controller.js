const bcrypt = require("bcrypt");
const model = require("../models/auth.model");
const { config } = require("../config/auth");
const handleDbError = require("../utils/handleDbError");
const {
  firmarAccessToken,
  firmarRefreshToken,
  verificarRefreshToken,
  hashToken,
  fechaExpiracion,
} = require("../utils/tokens");

// Mismo mensaje si falla el correo o la clave: no se revela cuál de los dos es.
const MSG_CREDENCIALES = "Correo o contraseña incorrectos.";

// Hash de relleno para que el tiempo de respuesta sea parecido aunque el correo no exista.
const HASH_RELLENO = bcrypt.hashSync("relleno-no-es-una-clave-real", config.bcryptRounds);

// Datos del usuario que se envían al frontend (sin password_hash).
const usuarioPublico = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol });

// Emite el par de tokens y guarda el hash del refresh token.
async function emitirTokens(usuario) {
  const accessToken = firmarAccessToken(usuario);
  const refreshToken = firmarRefreshToken(usuario);
  await model.guardarRefreshToken({
    usuarioId: usuario.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: fechaExpiracion(refreshToken),
  });
  return { accessToken, refreshToken };
}

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Debe enviar 'email' y 'password'." });
    }

    const usuario = await model.findByEmailConClave(email.trim());
    const claveCorrecta = await bcrypt.compare(password, usuario ? usuario.password_hash : HASH_RELLENO);
    if (!usuario || !claveCorrecta) {
      return res.status(401).json({ error: MSG_CREDENCIALES });
    }
    if (!usuario.activo) {
      return res.status(403).json({ error: "La cuenta está inactiva. Contacte al administrador." });
    }

    const tokens = await emitirTokens(usuario);
    res.status(200).json({ data: { ...tokens, usuario: usuarioPublico(usuario) } });
  } catch (err) {
    handleDbError(res, err);
  }
};

// POST /api/auth/refresh   body: { refreshToken }
// Verifica el refresh token, lo rota (revoca el usado y emite uno nuevo) y entrega un access nuevo.
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (typeof refreshToken !== "string" || !refreshToken) {
      return res.status(400).json({ error: "Debe enviar 'refreshToken'." });
    }

    let payload;
    try {
      payload = verificarRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ error: "Refresh token inválido o vencido." });
    }
    if (payload.tipo !== "refresh") {
      return res.status(401).json({ error: "Refresh token inválido o vencido." });
    }

    const guardado = await model.findRefreshToken(hashToken(refreshToken));
    if (!guardado || guardado.revoked || new Date(guardado.expires_at) < new Date()) {
      return res.status(401).json({ error: "Refresh token inválido o vencido." });
    }

    const usuario = await model.findById(guardado.usuario_id);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: "La sesión ya no es válida." });
    }

    // Rotación: el refresh token usado deja de servir. Si dos peticiones lo gastan a la vez, solo una gana.
    const revocado = await model.revocarRefreshToken(hashToken(refreshToken), usuario.id);
    if (!revocado) {
      return res.status(401).json({ error: "Refresh token inválido o vencido." });
    }

    const tokens = await emitirTokens(usuario);
    res.status(200).json({ data: tokens });
  } catch (err) {
    handleDbError(res, err);
  }
};

// POST /api/auth/logout   body: { refreshToken }   (requiere access token)
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (typeof refreshToken === "string" && refreshToken) {
      await model.revocarRefreshToken(hashToken(refreshToken), req.user.id);
    }
    res.status(200).json({ data: { mensaje: "Sesión cerrada correctamente." } });
  } catch (err) {
    handleDbError(res, err);
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  try {
    const usuario = await model.findById(req.user.id);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: "La sesión ya no es válida." });
    }
    res.status(200).json({ data: { usuario: usuarioPublico(usuario) } });
  } catch (err) {
    handleDbError(res, err);
  }
};

module.exports = { login, refresh, logout, me };
