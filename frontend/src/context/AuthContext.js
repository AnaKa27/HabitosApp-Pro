"use client";

// Contexto de autenticación: guarda el usuario de la sesión actual y expone
// login, logout y tieneRol a todos los componentes mediante el hook useAuth().
//
//   const { usuario, cargando, login, logout, tieneRol } = useAuth();
//
// - usuario:  { id, nombre, email, rol } o null si no hay sesión.
// - motivoSalida: "expirada" | "logout" | null (la usa AppShell para redirigir).
// - cargando: true mientras se restaura la sesión al abrir o recargar la página.
// - tieneRol("administrador", "entrenador"): true si el rol del usuario está en la lista.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, EVENTO_SESION_EXPIRADA } from "@/lib/api";
import { authStorage } from "@/lib/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  // Por qué no hay sesión: "expirada" (api.js no pudo renovarla) o "logout" (el usuario salió).
  // AppShell lo usa para decidir a dónde y con qué aviso redirigir al login.
  const [motivoSalida, setMotivoSalida] = useState(null);

  // 1) Al cargar la página: si hay un access token guardado, pedir /auth/me para
  //    recuperar el usuario. Si el access venció, api.js lo renueva solo.
  useEffect(() => {
    let activo = true; // evita actualizar el estado si el componente ya se desmontó

    async function restaurarSesion() {
      if (!authStorage.getAccessToken()) {
        authStorage.clear(); // por si quedó un refresh token suelto
        if (activo) setCargando(false);
        return;
      }
      try {
        const u = await authApi.me();
        if (activo) setUsuario(u);
      } catch {
        if (activo) setUsuario(null);
      } finally {
        if (activo) setCargando(false);
      }
    }

    restaurarSesion();
    return () => {
      activo = false;
    };
  }, []);

  // 2) Si api.js no logra recuperar la sesión (refresh vencido o token inválido),
  //    avisa con un evento: se limpia el usuario y AppShell envía al login.
  useEffect(() => {
    function alTerminarSesion() {
      setMotivoSalida("expirada");
      setUsuario(null);
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alTerminarSesion);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alTerminarSesion);
  }, []);

  // Inicia sesión; lanza ApiError si las credenciales son incorrectas.
  const login = useCallback(async (email, password) => {
    const u = await authApi.login(email, password);
    setMotivoSalida(null);
    setUsuario(u);
    return u;
  }, []);

  // Cierra sesión: borra los tokens locales; AppShell redirige al login.
  const logout = useCallback(async () => {
    await authApi.logout();
    setMotivoSalida("logout");
    setUsuario(null);
  }, []);

  // true si hay sesión y el rol del usuario está entre los indicados.
  const tieneRol = useCallback(
    (...roles) => Boolean(usuario) && roles.flat().includes(usuario.rol),
    [usuario]
  );

  const value = useMemo(
    () => ({ usuario, cargando, motivoSalida, login, logout, tieneRol }),
    [usuario, cargando, motivoSalida, login, logout, tieneRol]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook para usar el contexto en cualquier componente cliente.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider> (ver src/app/layout.js).");
  }
  return ctx;
}
