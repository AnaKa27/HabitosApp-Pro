import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Categorías de hábito · Nuevo" };

export default function Page() {
  return <ResourceForm resource="categorias-habito" mode="create" />;
}
