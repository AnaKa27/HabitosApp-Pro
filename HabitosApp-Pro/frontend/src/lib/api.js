// Cliente del API REST (Fetch API). Toda la comunicación con el backend pasa
// por aquí. La URL base se toma de la variable de entorno NEXT_PUBLIC_API_URL.

export class ApiError extends Error {
  constructor(message, { status = 0, detail = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

async function request(path, { method = "GET", body } = {}) {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) {
    throw new ApiError(
      "Falta la variable NEXT_PUBLIC_API_URL. Verifique el archivo .env.local de la carpeta frontend y reinicie el servidor."
    );
  }

  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el API. Verifique que el backend esté en ejecución."
    );
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    // La respuesta no era JSON (por ejemplo, el proxy no pudo llegar al backend).
  }

  if (!res.ok) {
    const fallback =
      res.status >= 500
        ? "El servidor no pudo procesar la solicitud. Verifique que el backend y la base de datos estén en ejecución."
        : "La solicitud no se pudo completar.";
    throw new ApiError(json?.error || fallback, {
      status: res.status,
      detail: json?.detalle || null,
    });
  }

  return json?.data;
}

// Operaciones CRUD genéricas sobre un recurso del API (ej. "/habitos").
export const api = {
  list: (resource) => request(resource),
  get: (resource, id) => request(`${resource}/${id}`),
  create: (resource, data) => request(resource, { method: "POST", body: data }),
  update: (resource, id, data) =>
    request(`${resource}/${id}`, { method: "PUT", body: data }),
  remove: (resource, id) => request(`${resource}/${id}`, { method: "DELETE" }),
};
