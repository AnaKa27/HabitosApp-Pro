// Permisos por rol de HabitosApp Pro (fuente única para el frontend).
// IMPORTANTE: esto solo controla lo que se MUESTRA. El backend valida los
// mismos permisos en cada endpoint (401 sin sesión, 403 sin permiso).

export const ROLES = {
  ADMIN: "administrador",
  NUTRICIONISTA: "nutricionista",
  ENTRENADOR: "entrenador",
  USUARIO: "usuario",
};

// Rutas que se pueden ver sin iniciar sesión.
export const RUTAS_PUBLICAS = ["/login"];

export function esRutaPublica(pathname) {
  return RUTAS_PUBLICAS.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

// Rol dueño de cada catálogo: es el único que puede crear, editar y eliminar.
// Todos los usuarios autenticados pueden consultarlos.
const DUENO_CATALOGO = {
  "categorias-habito": ROLES.ADMIN,
  habitos: ROLES.ADMIN,
  alimentos: ROLES.NUTRICIONISTA,
  ejercicios: ROLES.ENTRENADOR,
};

// ¿Puede este rol realizar la acción sobre el recurso?
//   accion: "leer" | "escribir" (escribir = crear, editar y eliminar)
// Se usa para mostrar u ocultar botones (Nuevo, Editar, Eliminar...).
export function puede(rol, recurso, accion) {
  if (!rol) return false;
  if (recurso in DUENO_CATALOGO) {
    return accion === "leer" ? true : DUENO_CATALOGO[recurso] === rol;
  }
  if (recurso === "usuarios") return rol === ROLES.ADMIN; // gestión de usuarios
  if (recurso === "registros-habito") return rol === ROLES.USUARIO; // solo los propios
  return false;
}

// Roles que pueden ver una página. Devuelve null si basta con haber iniciado sesión.
export function rolesPermitidos(pathname) {
  if (pathname === "/usuarios" || pathname.startsWith("/usuarios/")) return [ROLES.ADMIN];
  if (pathname === "/mis-registros" || pathname.startsWith("/mis-registros/")) return [ROLES.USUARIO];

  // Páginas de crear (/alimentos/nuevo) y editar (/alimentos/3/editar): solo el rol dueño.
  const m = pathname.match(/^\/([^/]+)\/(nuevo|[^/]+\/editar)$/);
  if (m && m[1] in DUENO_CATALOGO) return [DUENO_CATALOGO[m[1]]];

  return null;
}
