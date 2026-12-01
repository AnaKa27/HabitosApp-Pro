import ResourceDetail from "@/components/crud/ResourceDetail";

export const metadata = { title: "Alimentos · Detalle" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceDetail resource="alimentos" id={id} />;
}
