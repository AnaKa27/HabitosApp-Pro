import ResourceForm from "@/components/crud/ResourceForm";
import RutaProtegida from "@/components/auth/RutaProtegida";
import { ROLES } from "@/lib/permisos";

export const metadata = { title: "Usuarios · Editar" };

export default async function Page({ params }) {
  const { id } = await params;
  return (
    <RutaProtegida roles={[ROLES.ADMIN]}>
      <ResourceForm resource="usuarios" mode="edit" id={id} />
    </RutaProtegida>
  );
}
