// Pruebas automáticas de la lógica de autenticación (sin base de datos ni servidor).
// Ejecutar:  npm test
const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_ACCESS_SECRET = "secreto-access-de-prueba";
process.env.JWT_REFRESH_SECRET = "secreto-refresh-de-prueba";
process.env.JWT_ACCESS_EXPIRES = "15m";
process.env.JWT_REFRESH_EXPIRES = "7d";
process.env.BCRYPT_ROUNDS = "4";

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// --- Modelo falso en memoria (reemplaza las consultas a PostgreSQL) ---
const modeloPath = require.resolve("../src/models/auth.model");
const db = { usuarios: [], tokens: [] };
require.cache[modeloPath] = {
  id: modeloPath, filename: modeloPath, loaded: true,
  exports: {
    findByEmailConClave: async (email) => db.usuarios.find((u) => u.email.toLowerCase() === email.toLowerCase()),
    findById: async (id) => {
      const u = db.usuarios.find((x) => x.id === id);
      return u && { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, activo: u.activo };
    },
    guardarRefreshToken: async ({ usuarioId, tokenHash, expiresAt }) => {
      db.tokens.push({ usuario_id: usuarioId, token_hash: tokenHash, expires_at: expiresAt, revoked: false });
    },
    findRefreshToken: async (hash) => db.tokens.find((t) => t.token_hash === hash),
    revocarRefreshToken: async (hash, usuarioId = null) => {
      const t = db.tokens.find((x) => x.token_hash === hash && !x.revoked && (usuarioId === null || x.usuario_id === usuarioId));
      if (!t) return false;
      t.revoked = true;
      return true;
    },
  },
};

const controller = require("../src/controllers/auth.controller");
const { authenticate, authorizeRoles } = require("../src/middlewares/auth.middleware");
const tokens = require("../src/utils/tokens");

// Utilidades para simular req/res de Express.
function res() {
  const r = { statusCode: 200, body: null };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  return r;
}
async function correr(fn, req) {
  const r = res();
  let siguio = false;
  await fn(req, r, () => { siguio = true; });
  return { r, siguio };
}

test.before(async () => {
  const hash = await bcrypt.hash("ClaveSegura1", 4);
  db.usuarios.push(
    { id: 1, nombre: "Admin", email: "admin@x.com", password_hash: hash, rol: "administrador", activo: true },
    { id: 2, nombre: "Nutri", email: "nutri@x.com", password_hash: hash, rol: "nutricionista", activo: true },
    { id: 3, nombre: "Inactivo", email: "off@x.com", password_hash: hash, rol: "usuario", activo: false }
  );
});

// ---------------- Middlewares ----------------
test("authenticate: sin token responde 401", async () => {
  const { r, siguio } = await correr(authenticate, { headers: {} });
  assert.equal(r.statusCode, 401);
  assert.equal(siguio, false);
});

test("authenticate: token inválido responde 401", async () => {
  const { r } = await correr(authenticate, { headers: { authorization: "Bearer abc.def.ghi" } });
  assert.equal(r.statusCode, 401);
});

test("authenticate: token vencido responde 401 con TOKEN_EXPIRED", async () => {
  const vencido = jwt.sign({ sub: 1, rol: "administrador", tipo: "access" }, process.env.JWT_ACCESS_SECRET, { expiresIn: -10 });
  const { r } = await correr(authenticate, { headers: { authorization: `Bearer ${vencido}` } });
  assert.equal(r.statusCode, 401);
  assert.equal(r.body.codigo, "TOKEN_EXPIRED");
});

test("authenticate: un refresh token usado como access responde 401", async () => {
  const refresh = tokens.firmarRefreshToken({ id: 1 });
  const { r } = await correr(authenticate, { headers: { authorization: `Bearer ${refresh}` } });
  assert.equal(r.statusCode, 401);
});

test("authenticate: access con tipo equivocado firmado con el secreto de access responde 401", async () => {
  const falso = jwt.sign({ sub: 1, rol: "administrador", tipo: "refresh" }, process.env.JWT_ACCESS_SECRET, { expiresIn: "5m" });
  const { r } = await correr(authenticate, { headers: { authorization: `Bearer ${falso}` } });
  assert.equal(r.statusCode, 401);
});

test("authenticate: access válido deja req.user = { id, rol }", async () => {
  const access = tokens.firmarAccessToken({ id: 2, rol: "nutricionista" });
  const req = { headers: { authorization: `Bearer ${access}` } };
  const { siguio } = await correr(authenticate, req);
  assert.equal(siguio, true);
  assert.deepEqual(req.user, { id: 2, rol: "nutricionista" });
});

test("authorizeRoles: rol no autorizado responde 403 y el autorizado continúa", async () => {
  const mw = authorizeRoles("entrenador");
  const malo = await correr(mw, { user: { id: 2, rol: "nutricionista" } });
  assert.equal(malo.r.statusCode, 403);
  const bueno = await correr(mw, { user: { id: 9, rol: "entrenador" } });
  assert.equal(bueno.siguio, true);
  const sinSesion = await correr(mw, {});
  assert.equal(sinSesion.r.statusCode, 401);
});

// ---------------- Controlador de autenticación ----------------
test("login correcto devuelve los dos tokens y el usuario sin password_hash", async () => {
  const { r } = await correr(controller.login, { body: { email: "ADMIN@x.com", password: "ClaveSegura1" } });
  assert.equal(r.statusCode, 200);
  const { accessToken, refreshToken, usuario } = r.body.data;
  assert.ok(accessToken && refreshToken);
  assert.deepEqual(usuario, { id: 1, nombre: "Admin", email: "admin@x.com", rol: "administrador" });
  assert.equal(JSON.stringify(r.body).includes("password_hash"), false);
  const payload = tokens.verificarAccessToken(accessToken);
  assert.equal(payload.tipo, "access");
  assert.equal(payload.rol, "administrador");
  // El refresh se guarda hasheado, no completo.
  assert.ok(db.tokens.some((t) => t.token_hash === tokens.hashToken(refreshToken)));
  assert.equal(db.tokens.some((t) => t.token_hash === refreshToken), false);
});

test("login: clave incorrecta y correo inexistente dan el mismo 401 y mensaje", async () => {
  const a = await correr(controller.login, { body: { email: "admin@x.com", password: "otra-clave" } });
  const b = await correr(controller.login, { body: { email: "nadie@x.com", password: "ClaveSegura1" } });
  assert.equal(a.r.statusCode, 401);
  assert.equal(b.r.statusCode, 401);
  assert.equal(a.r.body.error, b.r.body.error);
});

test("login: usuario inactivo es rechazado (403)", async () => {
  const { r } = await correr(controller.login, { body: { email: "off@x.com", password: "ClaveSegura1" } });
  assert.equal(r.statusCode, 403);
  assert.equal(r.body.data, undefined);
});

test("login: faltan datos responde 400", async () => {
  const { r } = await correr(controller.login, { body: { email: "admin@x.com" } });
  assert.equal(r.statusCode, 400);
});

test("refresh: entrega access nuevo, rota el refresh y el anterior deja de servir", async () => {
  const login = await correr(controller.login, { body: { email: "nutri@x.com", password: "ClaveSegura1" } });
  const viejo = login.r.body.data.refreshToken;

  const ok = await correr(controller.refresh, { body: { refreshToken: viejo } });
  assert.equal(ok.r.statusCode, 200);
  assert.ok(ok.r.body.data.accessToken);
  assert.notEqual(ok.r.body.data.refreshToken, viejo);

  const reuso = await correr(controller.refresh, { body: { refreshToken: viejo } });
  assert.equal(reuso.r.statusCode, 401);
});

test("refresh: un access token no sirve como refresh", async () => {
  const access = tokens.firmarAccessToken({ id: 1, rol: "administrador" });
  const { r } = await correr(controller.refresh, { body: { refreshToken: access } });
  assert.equal(r.statusCode, 401);
});

test("logout revoca el refresh token y /me devuelve el usuario", async () => {
  const login = await correr(controller.login, { body: { email: "admin@x.com", password: "ClaveSegura1" } });
  const { refreshToken } = login.r.body.data;

  const me = await correr(controller.me, { user: { id: 1, rol: "administrador" } });
  assert.equal(me.r.statusCode, 200);
  assert.equal(me.r.body.data.usuario.email, "admin@x.com");

  const out = await correr(controller.logout, { user: { id: 1 }, body: { refreshToken } });
  assert.equal(out.r.statusCode, 200);
  const despues = await correr(controller.refresh, { body: { refreshToken } });
  assert.equal(despues.r.statusCode, 401);
});

test("/me de un usuario inactivo o inexistente responde 401", async () => {
  const inactivo = await correr(controller.me, { user: { id: 3, rol: "usuario" } });
  assert.equal(inactivo.r.statusCode, 401);
  const nadie = await correr(controller.me, { user: { id: 99, rol: "usuario" } });
  assert.equal(nadie.r.statusCode, 401);
});
