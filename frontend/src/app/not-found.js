import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="not-found__code">Error 404</p>
      <h1 className="not-found__title">Página no encontrada</h1>
      <p className="not-found__text">La página que busca no existe o fue movida.</p>
      <div className="not-found__action">
        <Button href="/">Ir al área de trabajo</Button>
      </div>
    </div>
  );
}
