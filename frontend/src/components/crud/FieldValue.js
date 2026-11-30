import Badge from "@/components/ui/Badge";
import { formatDate, formatNumber } from "@/lib/format";

const NIVEL_TONE = { principiante: "green", intermedio: "amber", avanzado: "red" };

// Muestra el valor de un campo según su tipo (color, booleano, llave foránea…).
export default function FieldValue({ field, value, labels }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-faint">—</span>;
  }

  if (field.lookup) {
    const label = labels?.[field.name]?.[value];
    return label ? <span>{label}</span> : <span className="text-muted">#{value}</span>;
  }

  switch (field.type) {
    case "color":
      return (
        <span className="color-value">
          <span className="color-value__dot" style={{ backgroundColor: value }} />
          <span className="color-value__code">{value}</span>
        </span>
      );
    case "boolean":
      return <Badge tone={value ? "green" : "slate"}>{value ? field.trueLabel || "Sí" : field.falseLabel || "No"}</Badge>;
    case "number":
      return <span>{formatNumber(value)}{field.suffix ? ` ${field.suffix}` : ""}</span>;
    case "datetime":
      return <span>{formatDate(value)}</span>;
    case "select": {
      const opt = field.options?.find((o) => o.value === value);
      return <Badge tone={NIVEL_TONE[value] || field.tones?.[value] || "slate"}>{opt ? opt.label : value}</Badge>;
    }
    default:
      return <span>{String(value)}</span>;
  }
}
