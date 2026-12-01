import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Hábitos · Nuevo" };

export default function Page() {
  return <ResourceForm resource="habitos" mode="create" />;
}
