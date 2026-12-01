import Icon from "./Icons";

const ICONS = { success: "check", error: "alert", info: "alert" };

// Mensaje de éxito / error / información. "onClose" agrega el botón de cerrar.
export default function Alert({ type = "info", title, children, onClose, action }) {
  return (
    <div role={type === "error" ? "alert" : "status"} className={`alert alert--${type}`}>
      <Icon name={ICONS[type]} className="alert__icon" />
      <div className="alert__body">
        {title && <p className="alert__title">{title}</p>}
        {children && <div className={title ? "alert__content--spaced" : undefined}>{children}</div>}
        {action && <div className="alert__action">{action}</div>}
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Cerrar mensaje" className="alert__close">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}
