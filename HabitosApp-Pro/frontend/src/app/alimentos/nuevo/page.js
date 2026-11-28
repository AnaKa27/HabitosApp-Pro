import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Alimentos · Nuevo" };

export default function Page() {
  return <ResourceForm resource="alimentos" mode="create" />;
}
