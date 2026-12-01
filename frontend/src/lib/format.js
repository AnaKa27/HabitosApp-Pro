// Utilidades para mostrar los valores que devuelve el API.

// PostgreSQL devuelve los NUMERIC como texto ("8.00"); se muestran sin ceros sobrantes.
export function formatNumber(value) {
  if (value === null || value === undefined || value === "") return "—";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 }).format(n);
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}
