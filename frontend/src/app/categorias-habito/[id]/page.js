import ResourceDetail from "@/components/crud/ResourceDetail";

export const metadata = { title: "Categorías de hábito · Detalle" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceDetail resource="categorias-habito" id={id} />;
}
