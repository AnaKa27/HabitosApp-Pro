"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Icon from "@/components/ui/Icons";
import { LoadingState } from "@/components/ui/Spinner";

// Solo se aceptan destinos internos ("/habitos"); así se evita redirigir a otro sitio.
function destinoSeguro(valor) {
  return typeof valor === "string" && valor.startsWith("/") && !valor.startsWith("//") && !valor.startsWith("/login")
    ? valor
    : "/";
}

// Pantalla de inicio de sesión (modalidad: las cuentas las crea el administrador,
// por eso no hay pantalla de registro).
export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { usuario, cargando, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({}); // errores por campo
  const [errorApi, setErrorApi] = useState(""); // error devuelto por el servidor
  const [enviando, setEnviando] = useState(false);

  const destino = destinoSeguro(params.get("desde"));
  const sesionExpirada = params.get("expirada") === "1";

  // Si ya hay una sesión activa, no tiene sentido ver el login.
  useEffect(() => {
    if (!cargando && usuario) router.replace(destino);
  }, [cargando, usuario, destino, router]);

  // Validaciones del lado del cliente (el backend vuelve a validar).
  function validar() {
    const nuevos = {};
    if (!email.trim()) nuevos.email = "Ingrese su correo electrónico.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) nuevos.email = "Ingrese un correo válido.";
    if (!password) nuevos.password = "Ingrese su contraseña.";
    return nuevos;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorApi("");
    const nuevos = validar();
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      await login(email.trim(), password);
      router.replace(destino);
    } catch (error) {
      setErrorApi(error?.message || "No se pudo iniciar sesión.");
      setEnviando(false);
    }
  }

  // Mientras se restaura la sesión guardada o se redirige a un usuario ya autenticado.
  if (cargando || usuario) {
    return (
      <div className="login-screen">
        <LoadingState text="Verificando sesión…" />
      </div>
    );
  }

  return (
    <div className="login-screen">
      <div className="login-card card card--padded">
        <div className="login-brand">
          <span className="login-brand__logo"><Icon name="habit" /></span>
          <div>
            <h1 className="login-brand__title">HabitosApp Pro</h1>
            <p className="login-brand__subtitle">Inicie sesión para continuar</p>
          </div>
        </div>

        {sesionExpirada && !errorApi && (
          <div className="block-gap--md">
            <Alert type="info">Su sesión expiró. Inicie sesión nuevamente.</Alert>
          </div>
        )}
        {errorApi && (
          <div className="block-gap--md">
            <Alert type="error" onClose={() => setErrorApi("")}>{errorApi}</Alert>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="login-form">
          <div>
            <label htmlFor="login-email" className="field__label">Correo electrónico</label>
            <input id="login-email" type="email" autoComplete="username" value={email}
              disabled={enviando} placeholder="usuario@correo.com"
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={errores.email ? true : undefined}
              aria-describedby={errores.email ? "login-email-error" : undefined}
              className={`input${errores.email ? " input--error" : ""}`} />
            {errores.email && <p id="login-email-error" className="field__error">{errores.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="field__label">Contraseña</label>
            <input id="login-password" type="password" autoComplete="current-password" value={password}
              disabled={enviando}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errores.password ? true : undefined}
              aria-describedby={errores.password ? "login-password-error" : undefined}
              className={`input${errores.password ? " input--error" : ""}`} />
            {errores.password && <p id="login-password-error" className="field__error">{errores.password}</p>}
          </div>

          <Button type="submit" loading={enviando} className="login-submit">
            {enviando ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </div>
    </div>
  );
}