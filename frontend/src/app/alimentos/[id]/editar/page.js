import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Alimentos · Editar" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceForm resource="alimentos" mode="edit" id={id} />;
}
