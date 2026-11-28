import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Hábitos · Editar" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceForm resource="habitos" mode="edit" id={id} />;
}
