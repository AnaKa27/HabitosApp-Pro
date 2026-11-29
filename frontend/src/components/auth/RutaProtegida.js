"use client";

import { useAuth } from "@/context/AuthContext";
import AccesoDenegado from "@/components/auth/AccesoDenegado";

// Muestra el contenido solo si el usuario tiene uno de los roles indicados;
// de lo contrario muestra la pantalla de acceso denegado (403).
// Sin "roles" deja pasar a cualquier usuario autenticado.
// (La comprobación de que hay sesión la hace AppShell.)
export default function RutaProtegida({ roles, children }) {
  const { tieneRol } = useAuth();
  if (roles && roles.length > 0 && !tieneRol(...roles)) return <AccesoDenegado />;
  return children;
}
