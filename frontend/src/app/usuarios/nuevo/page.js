import ResourceForm from "@/components/crud/ResourceForm";
import RutaProtegida from "@/components/auth/RutaProtegida";
import { ROLES } from "@/lib/permisos";

export const metadata = { title: "Usuarios · Nuevo" };

export default function Page() {
  return (
    <RutaProtegida roles={[ROLES.ADMIN]}>
      <ResourceForm resource="usuarios" mode="create" />
    </RutaProtegida>
  );
}
