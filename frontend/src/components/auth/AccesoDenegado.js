import Button from "@/components/ui/Button";

// Pantalla que se muestra cuando el usuario está autenticado pero su rol no
// tiene permiso para ver la página (equivale a un 403).
export default function AccesoDenegado() {
  return (
    <div className="not-found">
      <p className="not-found__code">Error 403</p>
      <h1 className="not-found__title">Acceso denegado</h1>
      <p className="not-found__text">Su rol no tiene permiso para ver esta página.</p>
      <div className="not-found__action">
        <Button href="/">Ir al área de trabajo</Button>
      </div>
    </div>
  );
}
