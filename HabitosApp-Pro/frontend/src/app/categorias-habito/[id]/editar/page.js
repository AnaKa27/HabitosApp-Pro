import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Categorías de hábito · Editar" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceForm resource="categorias-habito" mode="edit" id={id} />;
}
