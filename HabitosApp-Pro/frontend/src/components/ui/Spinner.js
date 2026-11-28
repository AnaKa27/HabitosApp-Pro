export function Spinner({ size = 20 }) {
  return (
    <svg className="spinner" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Estado de carga para secciones completas.
export function LoadingState({ text = "Cargando…" }) {
  return (
    <div role="status" className="loading-state">
      <Spinner size={32} />
      <p>{text}</p>
    </div>
  );
}
