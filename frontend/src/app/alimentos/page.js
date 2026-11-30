import ResourceList from "@/components/crud/ResourceList";

export const metadata = { title: "Alimentos" };

export default function Page() {
  return <ResourceList resource="alimentos" />;
}
