import ResourceDetail from "@/components/crud/ResourceDetail";
import RutaProtegida from "@/components/auth/RutaProtegida";
import { ROLES } from "@/lib/permisos";

export const metadata = { title: "Usuarios · Detalle" };

export default async function Page({ params }) {
  const { id } = await params;
  return (
    <RutaProtegida roles={[ROLES.ADMIN]}>
      <ResourceDetail resource="usuarios" id={id} />
    </RutaProtegida>
  );
}
