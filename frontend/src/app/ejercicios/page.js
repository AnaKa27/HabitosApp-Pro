import ResourceList from "@/components/crud/ResourceList";

export const metadata = { title: "Ejercicios" };

export default function Page() {
  return <ResourceList resource="ejercicios" />;
}
