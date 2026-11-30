"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { setFlash } from "@/lib/flash";
import { RESOURCES, words } from "@/lib/resources";
import useLookups from "@/hooks/useLookups";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Icon from "@/components/ui/Icons";
import { LoadingState } from "@/components/ui/Spinner";
import FormField from "./FormField";

const toText = (field, value) => {
  if (value === null || value === undefined) return field.default !== undefined && field.type !== "boolean" ? String(field.default) : "";
  return field.type === "number" ? String(Number(value)) : String(value);
};

// Valores iniciales del formulario: del registro (editar) o los valores por defecto (crear).
function initialValues(fields, record) {
  const values = {};
  for (const f of fields) {
    if (f.type === "boolean") {
      values[f.name] = record ? !!record[f.name] : f.default ?? false;
    } else if (record) {
      values[f.name] = toText(f, record[f.name]);
    } else {
      values[f.name] = f.default !== undefined ? String(f.default) : "";
    }
  }
  return values;
}

function validate(fields, values) {
  const errors = {};
  for (const f of fields) {
    const v = values[f.name];
    const empty = typeof v === "string" && v.trim() === "";
    if (f.required && empty) {
      errors[f.name] = f.type === "select" ? "Seleccione una opción." : "Este campo es obligatorio.";
      continue;
    }
    if (empty) continue;
    if (f.type === "number") {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[f.name] = "Debe ser un número válido.";
      else if (f.minExclusive && n <= f.min) errors[f.name] = `Debe ser mayor que ${f.min}.`;
      else if (!f.minExclusive && f.min !== undefined && n < f.min) errors[f.name] = `No puede ser menor que ${f.min}.`;
      else if (f.max !== undefined && n > f.max) errors[f.name] = `No puede ser mayor que ${f.max}.`;
    }
    if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v.trim())) {
      errors[f.name] = "Ingrese un correo electrónico válido.";
    }
    if (f.minLength && typeof v === "string" && v.length < f.minLength) {
      errors[f.name] = `Debe tener al menos ${f.minLength} caracteres.`;
    }
    if (f.maxLength && typeof v === "string" && v.trim().length > f.maxLength) {
      errors[f.name] = `Máximo ${f.maxLength} caracteres.`;
    }
  }
  return errors;
}

// Convierte los valores del formulario al JSON que espera el API.
// Al crear, los campos opcionales vacíos no se envían; al editar, los que admiten
// NULL se envían como null para que el usuario pueda borrar su contenido.
function buildPayload(fields, values, isEdit) {
  const payload = {};
  for (const f of fields) {
    const v = values[f.name];
    if (isEdit && f.patchPath) continue; // viaja por su propio endpoint (ver onSubmit)
    if (f.type === "password") payload[f.name] = v; // la clave no se recorta
    else if (f.type === "boolean") payload[f.name] = !!v;
    else if (typeof v === "string" && v.trim() === "") {
      if (isEdit && f.nullable) payload[f.name] = null;
    }
    else if (f.type === "number") payload[f.name] = Number(v);
    else if (f.type === "select" && f.lookup) payload[f.name] = Number(v);
    else payload[f.name] = typeof v === "string" ? v.trim() : v;
  }
  return payload;
}

// Formulario de creación (mode="create") y edición (mode="edit").
export default function ResourceForm({ resource: resourceKey, mode, id }) {
  const resource = RESOURCES[resourceKey];
  const w = words(resource);
  const router = useRouter();
  const isEdit = mode === "edit";
  const fields = resource.fields.filter(
    (f) => f.form === "both" || (isEdit && f.form === "edit") || (!isEdit && f.form === "create")
  );
  const { usuario } = useAuth();
  // Campos que no se pueden tocar cuando el administrador edita su propia cuenta.
  const bloqueado = (f) => isEdit && f.lockOnSelf && usuario && String(usuario.id) === String(id);

  const lookups = useLookups(resource);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [values, setValues] = useState(() => initialValues(fields, null));
  const [original, setOriginal] = useState(null); // valores cargados (para detectar qué cambió)
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const record = await api.get(resource.apiPath, id);
        if (!cancelled) {
          const inicial = initialValues(fields, record);
          setValues(inicial);
          setOriginal(inicial);
        }
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, id, resource.apiPath]);

  const onChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    const found = validate(fields, values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const payload = buildPayload(fields, values, isEdit);
      if (isEdit) {
        await api.update(resource.apiPath, id, payload);
        // Campos con endpoint propio (ej. el rol del usuario): solo si cambiaron.
        for (const f of fields.filter((x) => x.patchPath && !bloqueado(x))) {
          if (values[f.name] === original?.[f.name]) continue;
          try {
            await api.patch(resource.apiPath, id, f.patchPath, { [f.name]: values[f.name] });
          } catch (err) {
            setSubmitError(`Los demás datos se guardaron, pero no se pudo cambiar ${f.label.toLowerCase()}: ${err.message}`);
            setSubmitting(false);
            return;
          }
        }
        setFlash(`${w.art[0].toUpperCase()}${w.art.slice(1)} ${resource.singular} fue ${w.actualizado} correctamente.`);
        router.push(`${resource.path}/${id}`);
      } else {
        await api.create(resource.apiPath, payload);
        setFlash(`${w.art[0].toUpperCase()}${w.art.slice(1)} ${resource.singular} fue ${w.creado} correctamente.`);
        router.push(resource.path);
      }
    } catch (err) {
      setSubmitError([err.message, err.detail].filter(Boolean).join(" "));
      setSubmitting(false);
    }
  };

  const backHref = isEdit ? `${resource.path}/${id}` : resource.path;
  const title = isEdit ? `Editar ${resource.singular}` : `${w.nuevo} ${resource.singular}`;

  return (
    <>
      <PageHeader title={title} description={isEdit ? `Modifique los datos de ${w.art} ${resource.singular} y guarde los cambios.` : `Complete el formulario para registrar ${w.una} ${resource.singular}.`}>
        <Button variant="secondary" href={backHref}>
          <Icon name="back" size={16} /> Volver
        </Button>
      </PageHeader>

      <div className="card card--padded">
        {loading ? (
          <LoadingState text={`Cargando ${resource.singular}…`} />
        ) : loadError ? (
          <Alert type="error" title={`No se pudo cargar ${w.art} ${resource.singular}`}
            action={<Button variant="secondary" href={resource.path}>Volver al listado</Button>}>
            {loadError}
          </Alert>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            {submitError && (
              <div className="block-gap--md">
                <Alert type="error" title={`No se pudo guardar ${w.art} ${resource.singular}`} onClose={() => setSubmitError(null)}>
                  {submitError}
                </Alert>
              </div>
            )}
            {lookups.error && (
              <div className="block-gap--md">
                <Alert type="error" title="No se pudieron cargar las opciones del formulario"
                  action={<Button variant="secondary" onClick={lookups.reload}>Reintentar</Button>}>
                  {lookups.error}
                </Alert>
              </div>
            )}

            <div className="form-grid">
              {fields.map((f) => (
                <FormField key={f.name} field={f} value={values[f.name]} error={errors[f.name]}
                  options={lookups.options[f.name]} locked={bloqueado(f)}
                  disabled={submitting || (f.lookup && lookups.loading) || bloqueado(f)}
                  onChange={onChange} />
              ))}
            </div>

            <div className="form-actions">
              <Button variant="secondary" href={backHref}>Cancelar</Button>
              <Button type="submit" loading={submitting} disabled={!!lookups.error}>
                {isEdit ? "Guardar cambios" : `Crear ${resource.singular}`}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
