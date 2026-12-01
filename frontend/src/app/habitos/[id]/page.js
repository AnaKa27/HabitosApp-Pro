import ResourceDetail from "@/components/crud/ResourceDetail";

export const metadata = { title: "Hábitos · Detalle" };

export default async function Page({ params }) {
  const { id } = await params;
  return <ResourceDetail resource="habitos" id={id} />;
}
