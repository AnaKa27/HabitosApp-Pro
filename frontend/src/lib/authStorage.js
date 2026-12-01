// Almacenamiento local de los tokens de sesión (access y refresh).
// Todas las lecturas y escrituras van dentro de try/catch porque localStorage
// puede no existir (render en el servidor de Next.js) o estar bloqueado por el
// navegador (modo privado, datos de sitio bloqueados).

const CLAVE_ACCESS = "habitos_access_token";
const CLAVE_REFRESH = "habitos_refresh_token";

// Lee un valor; devuelve null si no hay valor o si localStorage no está disponible.
function leer(clave) {
  try {
    if (typeof window === "undefined") return null; // render en el servidor
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

// Guarda un valor; si localStorage falla, la sesión simplemente no se persiste.
function escribir(clave, valor) {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(clave, valor);
  } catch {
    // Se ignora: la app sigue funcionando sin persistir la sesión.
  }
}

// Borra un valor.
function borrar(clave) {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(clave);
  } catch {
    // Se ignora.
  }
}

export const authStorage = {
  getAccessToken: () => leer(CLAVE_ACCESS),
  getRefreshToken: () => leer(CLAVE_REFRESH),

  // Guarda solo los tokens que lleguen: el /auth/refresh puede devolver un
  // refresh nuevo (rotación) o no; si no llega, se conserva el anterior.
  setTokens({ accessToken, refreshToken } = {}) {
    if (accessToken) escribir(CLAVE_ACCESS, accessToken);
    if (refreshToken) escribir(CLAVE_REFRESH, refreshToken);
  },

  // Cierre de sesión: elimina las credenciales guardadas localmente.
  clear() {
    borrar(CLAVE_ACCESS);
    borrar(CLAVE_REFRESH);
  },
};
