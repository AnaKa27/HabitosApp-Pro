"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { puede } from "@/lib/permisos";
import { setFlash } from "@/lib/flash";
import { RESOURCES, words } from "@/lib/resources";
import useFlash from "@/hooks/useFlash";
import useLookups from "@/hooks/useLookups";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Icon from "@/components/ui/Icons";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { LoadingState } from "@/components/ui/Spinner";
import FieldValue from "./FieldValue";

// Vista de detalle (Consultar un único registro) con acciones editar / eliminar.
export default function ResourceDetail({ resource: resourceKey, id }) {
  const resource = RESOURCES[resourceKey];
  const w = words(resource);
  const router = useRouter();

  // Editar y eliminar solo se muestran al rol dueño del módulo (el backend valida igual).
  const { usuario } = useAuth();
  const puedeEscribir = puede(usuario?.rol, resource.key, "escribir");

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [flash, clearFlash] = useFlash();
  const lookups = useLookups(resource);

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .get(resource.apiPath, id)
      .then((data) => !cancelled && setRecord(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [resource.apiPath, id]);

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.remove(resource.apiPath, id);
      setFlash(`${w.art[0].toUpperCase()}${w.art.slice(1)} ${resource.singular} "${record.nombre}" fue ${w.eliminado} correctamente.`);
      router.push(resource.path);
    } catch (err) {
      setDeleteError([err.message, err.detail].filter(Boolean).join(" "));
      setDeleting(false);
    }
  };

  const fields = resource.fields;

  return (
    <>
      <PageHeader
        title={record ? record.nombre : `Detalle de ${resource.singular}`}
        description={`Información completa de ${w.art} ${resource.singular}.`}
      >
        <Button variant="secondary" href={resource.path}>
          <Icon name="back" size={16} /> Volver al listado
        </Button>
        {record && (
          <>
            {puedeEscribir && (
              <>
                <Button href={`${resource.path}/${id}/editar`}>
                  <Icon name="pencil" size={16} /> Editar
                </Button>
                <Button variant="danger" onClick={() => { setDeleteError(null); setConfirming(true); }}>
                  <Icon name="trash" size={16} /> Eliminar
                </Button>
              </>
            )}
          </>
        )}
      </PageHeader>

      {flash && (
        <div className="block-gap">
          <Alert type="success" onClose={clearFlash}>{flash}</Alert>
        </div>
      )}

      <div className="card">
        {loading ? (
          <LoadingState text={`Cargando ${resource.singular}…`} />
        ) : error ? (
          <div className="card--padded">
            <Alert type="error" title={`No se pudo cargar ${w.art} ${resource.singular}`}
              action={<Button variant="secondary" href={resource.path}>Volver al listado</Button>}>
              {error}
            </Alert>
          </div>
        ) : (
          <dl className="detail-grid">
            <DetailRow label="ID"><span className="detail-row__id">{record.id}</span></DetailRow>
            {fields.map((f) => (
              <DetailRow key={f.name} label={f.label} wide={f.type === "textarea"}>
                <FieldValue field={f} value={record[f.name]} labels={lookups.labels} />
              </DetailRow>
            ))}
          </dl>
        )}
      </div>

      <ConfirmModal
        open={confirming}
        title={`Eliminar ${resource.singular}`}
        message={`¿Seguro que desea eliminar ${w.art} ${resource.singular} "${record?.nombre}"? Esta acción no se puede deshacer.`}
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}

function DetailRow({ label, wide = false, children }) {
  return (
    <div className={`detail-row${wide ? " detail-row--wide" : ""}`}>
      <dt className="detail-row__label">{label}</dt>
      <dd className="detail-row__value">{children}</dd>
    </div>
  );
}
