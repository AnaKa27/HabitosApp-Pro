import ResourceForm from "@/components/crud/ResourceForm";

export const metadata = { title: "Ejercicios · Nuevo" };

export default function Page() {
  return <ResourceForm resource="ejercicios" mode="create" />;
}
