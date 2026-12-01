# HabitosApp Pro — Frontend (Tareas 3 y 4)

Interfaz web en **Next.js 15** (App Router) con **CSS tradicional** (hojas de estilo en `src/styles/`) que consume
el API REST del backend mediante **Fetch API**. Implementa el CRUD completo de `categorias_habito`, `habitos`,
`ejercicios` y `alimentos`.

## Requisitos
- Node.js 18.18 o superior
- Backend de la Tarea 2 en ejecución (puerto 3000) y la base de datos creada con `database/tarea2_schema.sql`

## Ejecución
```bash
npm install
npm run dev        # puerto definido en FRONTEND_PORT (3001 por defecto)
```
Producción: `npm run build` y luego `npm start`.

## Variables de entorno (`.env.local`)
`.env.example` es la plantilla: se copia como `.env.local` (ese archivo no se sube a GitHub).

| Variable | Valor asignado | Descripción |
|---|---|---|
| `FRONTEND_PORT` | `3001` | Puerto del servidor del frontend (lo lee `scripts/next-con-env.mjs`). |
| `NEXT_PUBLIC_API_URL` | `/backend-api` | Ruta base que usa el navegador para llamar al API. Con el proxy incluido debe ser `/backend-api`. |
| `BACKEND_URL` | `http://localhost:3000` | URL del servidor del backend. Solo la usa el servidor de Next.js (proxy). |

> **¿Por qué un proxy?** El backend de la Tarea 2 no habilita CORS, así que el navegador no puede llamarlo
> directamente desde otro puerto. `next.config.mjs` reenvía `/backend-api/*` hacia `BACKEND_URL/api/*`,
> con lo cual no fue necesario modificar el backend. Tras cambiar `.env.local` hay que reiniciar el servidor.

## Rutas
| Ruta | Funcionalidad | Endpoint del API |
|---|---|---|
| `/` | Área de trabajo (panel principal) | `GET` de los 4 listados (para los totales) |
| `/{modulo}` | Listar (con búsqueda) y eliminar | `GET /api/{modulo}` · `DELETE /api/{modulo}/:id` |
| `/{modulo}/nuevo` | Crear | `POST /api/{modulo}` |
| `/{modulo}/[id]` | Ver detalle (y eliminar) | `GET /api/{modulo}/:id` · `DELETE /api/{modulo}/:id` |
| `/{modulo}/[id]/editar` | Editar | `GET /api/{modulo}/:id` · `PUT /api/{modulo}/:id` |

`{modulo}` = `categorias-habito`, `habitos`, `ejercicios`, `alimentos`.
La eliminación siempre pide confirmación en una ventana modal.

## Estructura
```
scripts/next-con-env.mjs  inicia Next.js con el puerto de FRONTEND_PORT
src/
├── app/                  páginas (rutas). Cada una solo monta el componente genérico del módulo.
│   ├── layout.js         menú de navegación + estructura general
│   ├── page.js           Área de trabajo
│   ├── globals.css       importa las hojas de estilo de src/styles/
│   └── {modulo}/ page.js · nuevo/page.js · [id]/page.js · [id]/editar/page.js
├── components/
│   ├── layout/           Navbar (menú lateral / móvil), Workspace
│   ├── crud/             ResourceList, ResourceForm, ResourceDetail, FormField, FieldValue
│   └── ui/               Button, Alert, ConfirmModal, Badge, Spinner, PageHeader, EmptyState, Icons
├── hooks/                useLookups (llaves foráneas), useFlash (mensajes de éxito)
├── lib/
│   ├── api.js            cliente Fetch del API (manejo de errores)
│   ├── resources.js      descripción de los 4 módulos (campos, validaciones, etiquetas)
│   └── format.js · flash.js
└── styles/
    ├── variables.css     paleta de colores, tipografía y medidas (variables CSS)
    ├── base.css          reinicio y estilos del documento
    ├── layout.css        menú lateral, barra superior móvil y contenedor principal
    ├── ui.css            botones, mensajes, insignias, modal, spinner, encabezados
    ├── crud.css          listado (tabla y búsqueda), formulario y detalle
    └── workspace.css     Área de trabajo
```
Cada módulo se describe una sola vez en `lib/resources.js`; de esa descripción salen la tabla, el
formulario y el detalle. En el hábito, la categoría se elige de una lista cargada desde el API
(llave foránea `categoria_id`).

## Diseño
- **Paleta:** esmeralda (`#059669`) como color principal, menú lateral en pizarra oscura (`#0f172a`), fondo
  `#f8fafc`, rojo para acciones destructivas. Todos los colores están como variables en `styles/variables.css`.
- **Tipografía:** Inter (paquete local `@fontsource-variable/inter`).
- **Navegación:** menú lateral fijo en escritorio; barra superior con menú desplegable en móvil.
- **Estilos:** CSS tradicional con nombres de clase por componente (`.btn`, `.card`, `.table`, `.modal`…), sin Tailwind.

## Sesión, roles y guardas de ruta (Tarea 4)
- `src/lib/authStorage.js` guarda el access y el refresh token en `localStorage` (decisión por simplicidad; la alternativa más segura son cookies `httpOnly`).
- `src/lib/api.js` envía `Authorization: Bearer <access>` y, ante un `401` con `codigo: "TOKEN_EXPIRED"`, renueva la sesión una sola vez con `/auth/refresh` y repite la petición.
- `src/context/AuthContext.js` expone `useAuth()` con `usuario`, `cargando`, `login`, `logout` y `tieneRol`.
- `src/components/auth/AppShell.js` y `RutaProtegida.js`: sin sesión redirigen a `/login`; con un rol sin permiso muestran «acceso denegado».
- `src/lib/permisos.js` es la matriz de permisos por rol. Con ella el menú, el listado, el detalle y el área de trabajo muestran u ocultan **Nuevo, Editar y Eliminar**. Es solo una ayuda visual: el backend valida cada petición (401 y 403).
