"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { RESOURCES } from "@/lib/resources";

// Carga los registros relacionados por llave foránea (ej. las categorías de un
// hábito). Devuelve, por cada campo con "lookup":
//   labels[campo]  -> { [id]: "Nombre" }   (para mostrar el nombre en tablas/detalle)
//   options[campo] -> [{ value, label }]   (para el <select> del formulario)
export default function useLookups(resource) {
  const lookupFields = resource.fields.filter((f) => f.lookup);
  const [state, setState] = useState({ loading: lookupFields.length > 0, error: null, labels: {}, options: {} });

  const load = useCallback(async () => {
    if (lookupFields.length === 0) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const entries = await Promise.all(
        lookupFields.map(async (f) => {
          const rows = await api.list(RESOURCES[f.lookup.resource].apiPath);
          return [f.name, f.lookup.labelKey, rows];
        })
      );
      const labels = {};
      const options = {};
      for (const [name, labelKey, rows] of entries) {
        labels[name] = Object.fromEntries(rows.map((r) => [r.id, r[labelKey]]));
        options[name] = rows.map((r) => ({ value: String(r.id), label: r[labelKey] }));
      }
      setState({ loading: false, error: null, labels, options });
    } catch (err) {
      setState({ loading: false, error: err.message, labels: {}, options: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource.key]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
