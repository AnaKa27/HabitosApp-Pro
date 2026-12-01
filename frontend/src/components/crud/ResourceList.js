"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { puede } from "@/lib/permisos";
import { RESOURCES, words } from "@/lib/resources";
import useFlash from "@/hooks/useFlash";
import useLookups from "@/hooks/useLookups";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Icon from "@/components/ui/Icons";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { LoadingState } from "@/components/ui/Spinner";
import FieldValue from "./FieldValue";

// Listado (Consultar todos) con búsqueda, y acciones ver / editar / eliminar.
export default function ResourceList({ resource: resourceKey }) {
  const resource = RESOURCES[resourceKey];
  const w = words(resource);
  const columns = useMemo(() => resource.fields.filter((f) => f.list), [resource]);

  // Crear, editar y eliminar solo se muestran al rol dueño del módulo. Es una ayuda
  // visual: el backend valida el rol de todos modos (403).
  const { usuario } = useAuth();
  const puedeEscribir = puede(usuario?.rol, resource.key, "escribir");

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [flash, clearFlash] = useFlash();
  const lookups = useLookups(resource);

  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await api.list(resource.apiPath));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [resource.apiPath]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((f) => {
        const raw = row[f.name];
        const text = f.lookup ? lookups.labels[f.name]?.[raw] ?? raw : raw;
        return String(text ?? "").toLowerCase().includes(q);
      })
    );
  }, [rows, query, columns, lookups.labels]);

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.remove(resource.apiPath, target.id);
      setRows((prev) => prev.filter((r) => r.id !== target.id));
      setNotice(`${w.art[0].toUpperCase()}${w.art.slice(1)} ${resource.singular} "${target.nombre}" fue ${w.eliminado} correctamente.`);
      setTarget(null);
    } catch (err) {
      setDeleteError([err.message, err.detail].filter(Boolean).join(" "));
    } finally {
      setDeleting(false);
    }
  };

  const message = notice || flash;
  const dismiss = () => {
    setNotice(null);
    clearFlash();
  };

  return (
    <>
      <PageHeader title={resource.plural} description={resource.description}>
        <Button variant="secondary" onClick={load} disabled={loading}>
          <Icon name="refresh" size={16} /> Actualizar
        </Button>
        {puedeEscribir && (
          <Button href={`${resource.path}/nuevo`}>
            <Icon name="plus" size={16} /> {w.nuevo} {resource.singular}
          </Button>
        )}
      </PageHeader>

      {message && (
        <div className="block-gap">
          <Alert type="success" onClose={dismiss}>{message}</Alert>
        </div>
      )}
      {lookups.error && (
        <div className="block-gap">
          <Alert type="error" title="No se pudieron cargar los datos relacionados">{lookups.error}</Alert>
        </div>
      )}

      <div className="card card--clip">
        {loading ? (
          <LoadingState text={`Cargando ${resource.plural.toLowerCase()}…`} />
        ) : error ? (
          <div className="card--padded">
            <Alert type="error" title="No se pudo cargar el listado"
              action={<Button variant="secondary" onClick={load}>Reintentar</Button>}>
              {error}
            </Alert>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState title={`Aún no hay ${resource.plural.toLowerCase()} registrados`}>
            {puedeEscribir && (
              <div className="empty-state__action">
                <Button href={`${resource.path}/nuevo`}>
                  <Icon name="plus" size={16} /> Crear {w.una} {resource.singular}
                </Button>
              </div>
            )}
          </EmptyState>
        ) : (
          <>
            <div className="toolbar">
              <div className="search">
                <Icon name="search" size={16} className="search__icon" />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Buscar en ${resource.plural.toLowerCase()}…`} aria-label="Buscar"
                  className="search__input" />
              </div>
              <p className="toolbar__count">
                {filtered.length} de {rows.length} registro{rows.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    {columns.map((f) => (
                      <th key={f.name} scope="col">{f.label}</th>
                    ))}
                    <th scope="col" className="table__th-actions">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 2}>
                        <EmptyState title="Sin resultados">No hay registros que coincidan con “{query}”.</EmptyState>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <tr key={row.id}>
                        <td className="table__id">{row.id}</td>
                        {columns.map((f) => (
                          <td key={f.name} className={`${f.name === "nombre" ? "table__name" : ""} ${f.type === "text" && f.name === "descripcion" ? "table__truncate" : ""}`.trim() || undefined}>
                            <FieldValue field={f} value={row[f.name]} labels={lookups.labels} />
                          </td>
                        ))}
                        <td>
                          <div className="row-actions">
                            <Button href={`${resource.path}/${row.id}`} variant="ghost" iconOnly aria-label={`Ver ${row.nombre}`} title="Ver detalle">
                              <Icon name="eye" size={16} />
                            </Button>
                            {puedeEscribir && (
                              <>
                                <Button href={`${resource.path}/${row.id}/editar`} variant="ghost" iconOnly aria-label={`Editar ${row.nombre}`} title="Editar">
                                  <Icon name="pencil" size={16} />
                                </Button>
                                <Button variant="ghost-danger" iconOnly onClick={() => { setDeleteError(null); setTarget(row); }}
                                  aria-label={`Eliminar ${row.nombre}`} title="Eliminar">
                                  <Icon name="trash" size={16} />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        open={!!target}
        title={`Eliminar ${resource.singular}`}
        message={`¿Seguro que desea eliminar ${w.art} ${resource.singular} "${target?.nombre}"? Esta acción no se puede deshacer.`}
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
