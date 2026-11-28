import ResourceList from "@/components/crud/ResourceList";

export const metadata = { title: "Hábitos" };

export default function Page() {
  return <ResourceList resource="habitos" />;
}
