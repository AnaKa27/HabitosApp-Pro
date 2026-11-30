// Cliente del API REST (Fetch API). Toda la comunicación con el backend pasa
// por aquí. La URL base se toma de la variable de entorno NEXT_PUBLIC_API_URL.
//
// Tarea 4: además de las operaciones CRUD, este archivo
//  - envía el access token en cada petición (cabecera Authorization: Bearer),
//  - renueva el access token automáticamente cuando el backend responde
//    401 con codigo "TOKEN_EXPIRED" (usando el refresh token), y reintenta la
//    petición original una sola vez,
//  - avisa a la aplicación cuando la sesión ya no se puede recuperar.

import { authStorage } from "@/lib/authStorage";

// Evento que se dispara en window cuando la sesión terminó (AuthContext lo escucha
// para limpiar el usuario y mandar a /login).
export const EVENTO_SESION_EXPIRADA = "auth:sesion-expirada";

export class ApiError extends Error {
  constructor(message, { status = 0, detail = null, codigo = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.codigo = codigo; // por ejemplo "TOKEN_EXPIRED"
  }
}

// Petición "pura": hace el fetch, interpreta la respuesta y lanza ApiError si falla.
// Si conAuth es true agrega el access token guardado.
async function enviar(path, { method = "GET", body, conAuth = true } = {}) {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) {
    throw new ApiError(
      "Falta la variable NEXT_PUBLIC_API_URL. Verifique el archivo .env.local de la carpeta frontend y reinicie el servidor."
    );
  }

  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (conAuth) {
    const token = authStorage.getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el API. Verifique que el backend esté en ejecución."
    );
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    // La respuesta no era JSON (por ejemplo, el proxy no pudo llegar al backend).
  }

  if (!res.ok) {
    const fallback =
      res.status >= 500
        ? "El servidor no pudo procesar la solicitud. Verifique que el backend y la base de datos estén en ejecución."
        : res.status === 403
        ? "No tiene permisos para realizar esta acción."
        : "La solicitud no se pudo completar.";
    throw new ApiError(json?.error || fallback, {
      status: res.status,
      detail: json?.detalle || null,
      codigo: json?.codigo || null,
    });
  }

  return json?.data;
}

// Renovación del access token. Si varias peticiones fallan a la vez por token
// vencido, todas comparten UNA sola renovación (evita gastar el refresh token
// varias veces, cosa que fallaría si el backend rota los refresh tokens).
let renovacionEnCurso = null;

function renovarSesion() {
  if (!renovacionEnCurso) {
    renovacionEnCurso = (async () => {
      const refreshToken = authStorage.getRefreshToken();
      if (!refreshToken) {
        throw new ApiError("No hay una sesión que renovar.", { status: 401 });
      }
      const data = await enviar("/auth/refresh", {
        method: "POST",
        body: { refreshToken },
        conAuth: false, // el refresh token va en el body, no como Bearer
      });
      // Guarda el access nuevo y, si el backend rotó el refresh, también el nuevo.
      authStorage.setTokens(data);
    })().finally(() => {
      renovacionEnCurso = null;
    });
  }
  return renovacionEnCurso;
}

// Cierra la sesión localmente y avisa a la aplicación.
function sesionTerminada() {
  authStorage.clear();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
  }
}

// Petición protegida: si el access venció, renueva y reintenta una sola vez.
async function request(path, opciones = {}) {
  try {
    return await enviar(path, opciones);
  } catch (error) {
    const sinAuth = opciones.conAuth === false;
    if (!(error instanceof ApiError) || error.status !== 401 || sinAuth) throw error;

    // 401 por token vencido: intentar renovar y reintentar.
    if (error.codigo === "TOKEN_EXPIRED") {
      try {
        await renovarSesion();
      } catch {
        sesionTerminada();
        throw new ApiError("Su sesión expiró. Inicie sesión nuevamente.", { status: 401 });
      }
      try {
        return await enviar(path, opciones);
      } catch (error2) {
        if (error2 instanceof ApiError && error2.status === 401) sesionTerminada();
        throw error2;
      }
    }

    // 401 por token ausente o inválido: no hay nada que renovar.
    sesionTerminada();
    throw error;
  }
}

// Operaciones CRUD genéricas sobre un recurso del API (ej. "/habitos").
export const api = {
  list: (resource) => request(resource),
  get: (resource, id) => request(`${resource}/${id}`),
  create: (resource, data) => request(resource, { method: "POST", body: data }),
  update: (resource, id, data) =>
    request(`${resource}/${id}`, { method: "PUT", body: data }),
  remove: (resource, id) => request(`${resource}/${id}`, { method: "DELETE" }),
  // PATCH sobre un subrecurso (ej. api.patch("/usuarios", 3, "rol", { rol: "entrenador" })).
  patch: (resource, id, sub, data) =>
    request(`${resource}/${id}/${sub}`, { method: "PATCH", body: data }),
};

// Operaciones de autenticación.
export const authApi = {
  // Inicia sesión: guarda los tokens y devuelve el usuario.
  async login(email, password) {
    const data = await enviar("/auth/login", {
      method: "POST",
      body: { email, password },
      conAuth: false,
    });
    authStorage.setTokens(data);
    return data.usuario;
  },

  // Usuario de la sesión actual (sirve para restaurar la sesión al recargar).
  async me() {
    const data = await request("/auth/me");
    return data.usuario;
  },

  // Cierra sesión: avisa al backend (si se puede) y SIEMPRE borra los tokens locales.
  async logout() {
    const refreshToken = authStorage.getRefreshToken();
    try {
      await enviar("/auth/logout", { method: "POST", body: { refreshToken } });
    } catch {
      // Aunque el backend falle o el token ya venciera, la sesión local se cierra igual.
    } finally {
      authStorage.clear();
    }
  },
};
