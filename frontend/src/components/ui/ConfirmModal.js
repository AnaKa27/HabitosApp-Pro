"use client";

import { useEffect } from "react";
import Button from "./Button";
import Alert from "./Alert";
import Icon from "./Icons";

// Ventana modal de confirmación (se usa antes de eliminar un registro).
export default function ConfirmModal({ open, title, message, confirmLabel = "Eliminar", loading = false, error, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !loading && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal__backdrop" onClick={() => !loading && onCancel()} />
      <div className="modal__dialog">
        <div className="modal__header">
          <div className="modal__icon">
            <Icon name="trash" />
          </div>
          <div className="modal__text">
            <h2 id="modal-title" className="modal__title">{title}</h2>
            <p className="modal__message">{message}</p>
          </div>
        </div>
        {error && (
          <div className="modal__error">
            <Alert type="error">{error}</Alert>
          </div>
        )}
        <div className="modal__actions">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancelar</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
