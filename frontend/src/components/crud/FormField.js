// Campo de formulario: etiqueta + control + ayuda + mensaje de error.
export default function FormField({ field, value, error, options = [], disabled, locked = false, onChange }) {
  const id = `field-${field.name}`;
  const inputClass = `input${error ? " input--error" : ""}`;
  const describedBy = error ? `${id}-error` : field.help ? `${id}-help` : undefined;

  let control;
  if (field.type === "textarea") {
    control = (
      <textarea id={id} rows={3} value={value} disabled={disabled} placeholder={field.placeholder}
        onChange={(e) => onChange(field.name, e.target.value)} aria-describedby={describedBy}
        className={inputClass} />
    );
  } else if (field.type === "select") {
    const opts = field.lookup ? options : field.options;
    control = (
      <select id={id} value={value} disabled={disabled}
        onChange={(e) => onChange(field.name, e.target.value)} aria-describedby={describedBy}
        className={inputClass}>
        {(field.required || field.lookup) && <option value="">Seleccione una opción…</option>}
        {opts.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  } else if (field.type === "boolean") {
    control = (
      <label className="checkbox">
        <input id={id} type="checkbox" checked={!!value} disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.checked)}
          className="checkbox__input" />
        {value ? field.trueLabel || "Sí" : field.falseLabel || "No"}
      </label>
    );
  } else if (field.type === "color") {
    control = (
      <div className="color-control">
        <input id={id} type="color" value={value} disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="color-control__input" />
        <span className="color-control__code">{value}</span>
      </div>
    );
  } else {
    control = (
      <input id={id} value={value} disabled={disabled} placeholder={field.placeholder}
        type={field.type === "number" ? "number" : field.type === "email" || field.type === "password" ? field.type : "text"}
        autoComplete={field.type === "password" ? "new-password" : field.type === "email" ? "off" : undefined}
        step={field.type === "number" ? "any" : undefined}
        min={field.type === "number" ? field.min : undefined}
        max={field.type === "number" ? field.max : undefined}
        maxLength={field.maxLength}
        onChange={(e) => onChange(field.name, e.target.value)} aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={inputClass} />
    );
  }

  return (
    <div className={field.type === "textarea" ? "field--wide" : undefined}>
      {field.type !== "boolean" ? (
        <label htmlFor={id} className="field__label">
          {field.label}
          {field.required && <span className="field__required">*</span>}
        </label>
      ) : (
        <span className="field__label">{field.label}</span>
      )}
      {control}
      {error ? (
        <p id={`${id}-error`} className="field__error">{error}</p>
      ) : (
        (locked ? field.lockHelp : field.help) && <p id={`${id}-help`} className="field__help">{locked ? field.lockHelp : field.help}</p>
      )}
    </div>
  );
}
