// QA de autenticación y roles — Tarea 4, HabitosApp Pro.
// Ejecuta la tabla de pruebas (login, tokens, 401 y 403 en los catálogos) contra el backend en marcha y escribe resultados_qa.csv
// y resultados_qa.md con el resultado esperado y el obtenido de cada prueba.
//
// Uso (Node 18+; no necesita instalar nada):
//   1) Backend arriba, base creada con los scripts y seed:admin ejecutado.
//   2) Un usuario por cada rol (npm run seed:admin y npm run seed:demo).
//   3) Copie qa.env.example a qa.env, complete los valores y ejecute:
//        node --env-file=qa.env qa-roles.mjs
//
// Nota: crea y borra registros de prueba con el prefijo "QA_" en los 4 catálogos.

import { createHmac } from "node:crypto";
import { writeFileSync } from "node:fs";

const BASE = (process.env.QA_BASE_URL || "http://localhost:3000/api").replace(/\/$/, "");
const ROLES = ["administrador", "nutricionista", "entrenador", "usuario"];
const CRED = Object.fromEntries(
  ROLES.map((r) => [r, { email: process.env[`QA_${r.toUpperCase()}_EMAIL`], password: process.env[`QA_${r.toUpperCase()}_PASSWORD`] }])
);

// Dueño de cada catálogo (debe coincidir con la matriz de permisos del grupo).
const CATALOGOS = {
  "categorias-habito": { dueno: "administrador", crear: () => ({ nombre: `QA_cat_${Date.now()}`, descripcion: "Prueba QA", color_hex: "#B5651D" }), editar: { descripcion: "Editado por QA" } },
  habitos: { dueno: "administrador", crear: (ctx) => ({ nombre: `QA_habito_${Date.now()}`, categoria_id: ctx.categoriaId, unidad_medida: "veces", meta_diaria_sugerida: 1 }), editar: { descripcion: "Editado por QA" } },
  alimentos: { dueno: "nutricionista", crear: () => ({ nombre: `QA_alimento_${Date.now()}`, grupo: "QA", calorias_100g: 10, proteinas_100g: 1, carbohidratos_100g: 1, grasas_100g: 1 }), editar: { grupo: "QA editado" } },
  ejercicios: { dueno: "entrenador", crear: () => ({ nombre: `QA_ejercicio_${Date.now()}`, grupo_muscular: "Core", nivel: "principiante" }), editar: { descripcion: "Editado por QA" } },
};

const filas = [];
let n = 0;
const registrar = (grupo, prueba, esperado, obtenido, detalle = "") => {
  n += 1;
  const ok = String(esperado) === String(obtenido);
  filas.push({ n, grupo, prueba, esperado, obtenido, resultado: ok ? "OK" : "FALLA", detalle });
  console.log(`${ok ? "✔" : "✘"} ${String(n).padStart(2, "0")} [${grupo}] ${prueba} → esperado ${esperado}, obtenido ${obtenido}${detalle ? ` (${detalle})` : ""}`);
};

async function llamar(metodo, ruta, { token, body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`${BASE}${ruta}`, { method: metodo, headers, body: body ? JSON.stringify(body) : undefined });
    let json = null;
    try { json = await res.json(); } catch { /* sin cuerpo JSON */ }
    return { status: res.status, json };
  } catch (e) {
    return { status: "SIN_CONEXION", json: null, detalle: e.message };
  }
}

// JWT HS256 firmado a mano para simular un token vencido (no hace falta instalar jsonwebtoken).
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function jwtFirmado(payload, secreto) {
  const base = `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}`;
  return `${base}.${createHmac("sha256", secreto).update(base).digest("base64url")}`;
}

const sesiones = {};
async function login(rol) {
  const { email, password } = CRED[rol];
  if (!email || !password) return null;
  const r = await llamar("POST", "/auth/login", { body: { email, password } });
  const d = r.json?.data ?? {};
  const access = d.accessToken ?? d.access_token ?? d.access ?? d.token;
  const refresh = d.refreshToken ?? d.refresh_token ?? d.refresh;
  return r.status === 200 && access ? { access, refresh, usuario: d.usuario ?? d.user } : null;
}

async function main() {
  console.log(`QA contra ${BASE}\n`);

  // 0. Inicio de sesión de cada rol
  for (const rol of ROLES) {
    sesiones[rol] = await login(rol);
    registrar("Login", `Login del rol ${rol}`, "OK", sesiones[rol] ? "OK" : "FALLA", sesiones[rol] ? "" : "revise credenciales QA_* o los nombres de los campos del token");
  }
  if (!sesiones.administrador) {
    console.log("\nSin sesión de administrador no se puede continuar (necesita el categoria_id para crear hábitos).");
    return cerrar();
  }

  // 0b. Autenticación: login incorrecto, /auth/me, refresh con rotación y logout
  const mal = await llamar("POST", "/auth/login", { body: { email: CRED.administrador.email, password: "clave-incorrecta-123" } });
  registrar("Auth", "Login con clave incorrecta", 401, mal.status);
  const sinToken = await llamar("GET", "/auth/me");
  registrar("Auth", "GET /auth/me sin token", 401, sinToken.status);
  const me = await llamar("GET", "/auth/me", { token: sesiones.administrador.access });
  registrar("Auth", "GET /auth/me con access token", 200, me.status);
  registrar("Auth", "Las respuestas no incluyen password_hash", "no", JSON.stringify(me.json).includes("password_hash") ? "sí" : "no");
  const accessComoRefresh = await llamar("POST", "/auth/refresh", { body: { refreshToken: sesiones.administrador.access } });
  registrar("Auth", "POST /auth/refresh con un access token", 401, accessComoRefresh.status);

  const aux = await login("administrador"); // sesión aparte para no gastar la de las demás pruebas
  if (aux?.refresh) {
    const rf = await llamar("POST", "/auth/refresh", { body: { refreshToken: aux.refresh } });
    registrar("Auth", "POST /auth/refresh con refresh token válido", 200, rf.status);
    const nuevoAccess = rf.json?.data?.accessToken ?? rf.json?.data?.access_token;
    const nuevoRefresh = rf.json?.data?.refreshToken ?? rf.json?.data?.refresh_token;
    registrar("Auth", "El refresh entrega un access token nuevo", "OK", nuevoAccess ? "OK" : "FALLA");
    const reuso = await llamar("POST", "/auth/refresh", { body: { refreshToken: aux.refresh } });
    registrar("Auth", "Reutilizar el refresh token ya rotado", 401, reuso.status);
    if (nuevoAccess && nuevoRefresh) {
      const out = await llamar("POST", "/auth/logout", { token: nuevoAccess, body: { refreshToken: nuevoRefresh } });
      registrar("Auth", "POST /auth/logout", 200, out.status);
      const trasLogout = await llamar("POST", "/auth/refresh", { body: { refreshToken: nuevoRefresh } });
      registrar("Auth", "Refresh token después de cerrar sesión", 401, trasLogout.status);
    }
  }

  // 1. Sin token / token inválido / refresh usado como access / token vencido
  for (const [rec] of Object.entries(CATALOGOS)) {
    const r = await llamar("GET", `/${rec}`);
    registrar("401", `GET /${rec} sin token`, 401, r.status);
  }
  for (const [rec] of Object.entries(CATALOGOS)) {
    const r = await llamar("POST", `/${rec}`, { body: {} });
    registrar("401", `POST /${rec} sin token`, 401, r.status);
  }
  for (const [rec] of Object.entries(CATALOGOS)) {
    const r = await llamar("GET", `/${rec}`, { token: "token.invalido.xyz" });
    registrar("401", `GET /${rec} con token inválido`, 401, r.status);
  }
  const refreshAdmin = sesiones.administrador.refresh;
  if (refreshAdmin) {
    const r = await llamar("GET", "/habitos", { token: refreshAdmin });
    registrar("401", "GET /habitos usando el refresh token como access", 401, r.status);
  } else {
    console.log("• Se omite la prueba del refresh token: el login no devolvió el campo del refresh.");
  }
  if (process.env.JWT_ACCESS_SECRET) {
    const ahora = Math.floor(Date.now() / 1000);
    const vencido = jwtFirmado({ sub: 1, rol: "administrador", tipo: "access", iat: ahora - 3600, exp: ahora - 1800 }, process.env.JWT_ACCESS_SECRET);
    const r = await llamar("GET", "/habitos", { token: vencido });
    registrar("401", "GET /habitos con access token vencido", 401, r.status);
    registrar("401", "Respuesta con token vencido trae codigo TOKEN_EXPIRED", "TOKEN_EXPIRED", r.json?.codigo ?? "(sin codigo)");
  } else {
    console.log("• Se omite la prueba de token vencido: defina JWT_ACCESS_SECRET en qa.env (el mismo del backend).");
  }

  // 2. Cualquier rol autenticado puede consultar los 4 catálogos
  for (const rol of ROLES) {
    if (!sesiones[rol]) continue;
    for (const rec of Object.keys(CATALOGOS)) {
      const r = await llamar("GET", `/${rec}`, { token: sesiones[rol].access });
      registrar("Consulta", `${rol}: GET /${rec}`, 200, r.status);
    }
  }

  // 3. Escritura: solo el dueño. Se prueba crear, editar y eliminar por rol.
  const ctx = {};
  const cats = await llamar("GET", "/categorias-habito", { token: sesiones.administrador.access });
  ctx.categoriaId = cats.json?.data?.[0]?.id;

  for (const [rec, cfg] of Object.entries(CATALOGOS)) {
    const dueno = cfg.dueno;
    if (!sesiones[dueno]) continue;

    // POST con cada rol (los que no son dueño deben recibir 403)
    for (const rol of ROLES) {
      if (!sesiones[rol] || rol === dueno) continue;
      const r = await llamar("POST", `/${rec}`, { token: sesiones[rol].access, body: cfg.crear(ctx) });
      registrar("403", `${rol}: POST /${rec}`, 403, r.status);
    }
    // POST del dueño
    const c = await llamar("POST", `/${rec}`, { token: sesiones[dueno].access, body: cfg.crear(ctx) });
    registrar("Escritura", `${dueno} (dueño): POST /${rec}`, 201, c.status);
    const id = c.json?.data?.id;
    if (!id) continue;
    if (rec === "categorias-habito") ctx.categoriaId ??= id;

    for (const rol of ROLES) {
      if (!sesiones[rol] || rol === dueno) continue;
      const u = await llamar("PUT", `/${rec}/${id}`, { token: sesiones[rol].access, body: cfg.editar });
      registrar("403", `${rol}: PUT /${rec}/${id}`, 403, u.status);
      const d = await llamar("DELETE", `/${rec}/${id}`, { token: sesiones[rol].access });
      registrar("403", `${rol}: DELETE /${rec}/${id}`, 403, d.status);
    }
    const u = await llamar("PUT", `/${rec}/${id}`, { token: sesiones[dueno].access, body: cfg.editar });
    registrar("Escritura", `${dueno} (dueño): PUT /${rec}/${id}`, 200, u.status);
    const d = await llamar("DELETE", `/${rec}/${id}`, { token: sesiones[dueno].access });
    registrar("Escritura", `${dueno} (dueño): DELETE /${rec}/${id}`, 200, d.status);
  }

  // 4. Cruce con el módulo de P4: los roles de catálogo no entran a registros-habito
  for (const rol of ["administrador", "nutricionista", "entrenador"]) {
    if (!sesiones[rol]) continue;
    const r = await llamar("GET", "/registros-habito", { token: sesiones[rol].access });
    registrar("403", `${rol}: GET /registros-habito`, 403, r.status);
  }
  // 5. Cruce con el módulo de P2: solo el administrador entra a /usuarios
  for (const rol of ["nutricionista", "entrenador", "usuario"]) {
    if (!sesiones[rol]) continue;
    const r = await llamar("GET", "/usuarios", { token: sesiones[rol].access });
    registrar("403", `${rol}: GET /usuarios`, 403, r.status);
  }

  cerrar();
}

function cerrar() {
  const fallas = filas.filter((f) => f.resultado === "FALLA").length;
  console.log(`\n${filas.length} pruebas · ${filas.length - fallas} OK · ${fallas} con falla`);

  const csv = ["n,grupo,prueba,esperado,obtenido,resultado", ...filas.map((f) => [f.n, f.grupo, `"${f.prueba}"`, f.esperado, f.obtenido, f.resultado].join(","))].join("\n");
  writeFileSync("resultados_qa.csv", csv, "utf-8");
  const md = [
    "# Resultados de QA — roles y catálogos",
    "",
    `Backend probado: ${BASE} · Fecha: ${new Date().toLocaleString("es-CO")}`,
    "",
    "| # | Grupo | Prueba | Esperado | Obtenido | Resultado |",
    "|---|---|---|---|---|---|",
    ...filas.map((f) => `| ${f.n} | ${f.grupo} | ${f.prueba} | ${f.esperado} | ${f.obtenido} | ${f.resultado} |`),
    "",
    `Total: ${filas.length} · OK: ${filas.length - fallas} · Con falla: ${fallas}`,
  ].join("\n");
  writeFileSync("resultados_qa.md", md, "utf-8");
  console.log("Se escribieron resultados_qa.csv y resultados_qa.md");
  process.exitCode = fallas ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(2); });
