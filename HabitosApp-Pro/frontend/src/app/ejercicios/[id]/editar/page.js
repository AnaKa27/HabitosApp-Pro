import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Ejercicios · Editar" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceForm resource="ejercicios" mode="edit" id={id} />;
}
