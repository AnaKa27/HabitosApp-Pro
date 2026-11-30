import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Iniciar sesión" };

// Página /login. El formulario es un componente cliente que lee parámetros de
// la URL (useSearchParams), por eso Next.js exige envolverlo en <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}