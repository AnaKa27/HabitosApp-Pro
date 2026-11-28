import ResourceList from "@/components/crud/ResourceList";

export const metadata = { title: "Categorías de hábito" };

export default function Page() {
  return <ResourceList resource="categorias-habito" />;
}
