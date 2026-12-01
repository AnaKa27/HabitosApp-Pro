"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { puede } from "@/lib/permisos";
import { RESOURCE_LIST, words } from "@/lib/resources";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Icon from "@/components/ui/Icons";
import { Spinner } from "@/components/ui/Spinner";

// Área de Trabajo: panel principal con acceso a cada módulo y su total de registros.
export default function Workspace() {
  const { usuario } = useAuth();
  const [counts, setCounts] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled(RESOURCE_LIST.map((r) => api.list(r.apiPath)));
    const nextCounts = {};
    const nextErrors = {};
    results.forEach((res, i) => {
      const key = RESOURCE_LIST[i].key;
      if (res.status === "fulfilled") nextCounts[key] = res.value.length;
      else nextErrors[key] = res.reason?.message || "Error desconocido";
    });
    setCounts(nextCounts);
    setErrors(nextErrors);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const failed = Object.keys(errors).length;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHeader title="Área de trabajo" description="Bienvenido a HabitosApp Pro. Elija un módulo para consultar, crear, editar o eliminar registros.">
        <Button variant="secondary" onClick={load} disabled={loading}>
          <Icon name="refresh" size={16} /> Actualizar
        </Button>
      </PageHeader>

      {!loading && failed > 0 && (
        <div className="block-gap--lg">
          <Alert type="error" title="No se pudieron consultar algunos módulos"
            action={<Button variant="secondary" onClick={load}>Reintentar</Button>}>
            {Object.values(errors)[0]}
          </Alert>
        </div>
      )}

      <section className="banner">
        <p className="banner__label">Registros en el sistema</p>
        <p className="banner__total">
          {loading ? <Spinner size={32} /> : failed === RESOURCE_LIST.length ? "—" : total}
        </p>
        <p className="banner__note">Entre categorías, hábitos, ejercicios y alimentos.</p>
      </section>

      <h2 className="section-title">Módulos</h2>
      <div className="module-grid">
        {RESOURCE_LIST.map((r) => {
          const w = words(r);
          return (
            <article key={r.key} className="module-card">
              <div className="module-card__top">
                <span className="module-card__icon">
                  <Icon name={r.icon} size={24} />
                </span>
                <div className="module-card__info">
                  <Link href={r.path} className="module-card__title">{r.plural}</Link>
                  <p className="module-card__desc">{r.description}</p>
                </div>
                <div className="module-card__count">
                  {loading ? (
                    <Spinner size={20} />
                  ) : errors[r.key] ? (
                    <span className="module-card__count-error">Sin datos</span>
                  ) : (
                    <>
                      <p className="module-card__count-number">{counts[r.key]}</p>
                      <p className="module-card__count-label">registros</p>
                    </>
                  )}
                </div>
              </div>
              <div className="module-card__actions">
                <Button href={r.path} variant="secondary">
                  <Icon name="eye" size={16} /> Ver listado
                </Button>
                {puede(usuario?.rol, r.key, "escribir") && (
                  <Button href={`${r.path}/nuevo`}>
                    <Icon name="plus" size={16} /> {w.nuevo} {r.singular}
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
