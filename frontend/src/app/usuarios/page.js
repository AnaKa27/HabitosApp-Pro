import ResourceList from "@/components/crud/ResourceList";
import RutaProtegida from "@/components/auth/RutaProtegida";
import { ROLES } from "@/lib/permisos";

export const metadata = { title: "Usuarios" };

// Gestión de usuarios: solo el administrador (el backend también devuelve 403 al resto).
export default function Page() {
  return (
    <RutaProtegida roles={[ROLES.ADMIN]}>
      <ResourceList resource="usuarios" />
    </RutaProtegida>
  );
}
