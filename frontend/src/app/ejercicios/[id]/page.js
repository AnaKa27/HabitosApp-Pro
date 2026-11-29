import ResourceDetail from "@/components/crud/ResourceDetail";

export const metadata = { title: "Ejercicios · Detalle" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceDetail resource="ejercicios" id={id} />;
}
