import Link from "next/link";
import { Spinner } from "./Spinner";

// variant: primary | secondary | danger | ghost | ghost-danger
// iconOnly: botón cuadrado que solo contiene un ícono (acciones de la tabla).
// Si recibe "href" se renderiza como enlace con el mismo estilo.
export default function Button({ variant = "primary", href, loading = false, iconOnly = false, disabled, className = "", children, ...props }) {
  const classes = `btn btn--${variant}${iconOnly ? " btn--icon" : ""}${className ? ` ${className}` : ""}`;
  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} disabled={disabled || loading} {...props}>
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
