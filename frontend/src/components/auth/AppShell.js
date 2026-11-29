"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { esRutaPublica, rolesPermitidos } from "@/lib/permisos";
import Navbar from "@/components/layout/Navbar";
import RutaProtegida from "@/components/auth/RutaProtegida";
import { LoadingState } from "@/components/ui/Spinner";

// Estructura de toda la aplicación y guarda de rutas:
//  - Rutas públicas (/login): se muestran solas, sin menú.
//  - Sin sesión: redirige a /login (recordando la página pedida en "desde").
//  - Con sesión: muestra el menú y la página; si el rol no alcanza, acceso denegado.
export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { usuario, cargando, motivoSalida } = useAuth();
  const publica = esRutaPublica(pathname);

  useEffect(() => {
    if (cargando || usuario || publica) return;
    // Al cerrar sesión voluntariamente no se recuerda la página; si la sesión
    // expiró, se avisa en el login.
    const params = new URLSearchParams();
    if (motivoSalida === "expirada") params.set("expirada", "1");
    if (motivoSalida !== "logout" && pathname !== "/") params.set("desde", pathname);
    const query = params.toString();
    router.replace(query ? `/login?${query}` : "/login");
  }, [cargando, usuario, publica, motivoSalida, pathname, router]);

  if (publica) return children;

  // Restaurando la sesión, o ya redirigiendo al login: no se muestra nada protegido.
  if (cargando || !usuario) {
    return (
      <div className="login-screen">
        <LoadingState text="Verificando sesión…" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="app-content">
        <main className="app-main">
          <RutaProtegida roles={rolesPermitidos(pathname)}>{children}</RutaProtegida>
        </main>
      </div>
    </>
  );
}