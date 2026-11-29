# HabitosApp-Pro
Plataforma web para la gestión, seguimiento y mantenimiento de hábitos saludables.

## Estructura del repositorio

```
HabitosApp-Pro/
├── backend/        API REST (Node.js + Express + PostgreSQL) — Tarea 2
│   ├── server.js
│   ├── .env.example        plantilla de variables de entorno (se copia como .env)
│   └── src/
│       ├── config/         conexión a PostgreSQL (db.js)
│       ├── routes/         rutas /api/...
│       ├── controllers/    validaciones y códigos de estado
│       ├── models/         consultas SQL parametrizadas
│       └── utils/          manejo de errores de PostgreSQL
├── database/
│   └── tarea2_schema.sql   tablas, llaves, restricciones y datos de prueba
└── frontend/       Interfaz web (Next.js + CSS) — Tarea 3
    ├── .env.example        plantilla de variables de entorno (se copia como .env.local)
    └── src/
        ├── app/            rutas de Next.js (una carpeta por módulo)
        ├── components/     ui/ · layout/ · crud/ (componentes reutilizables)
        ├── hooks/
        ├── lib/            cliente del API y configuración de los módulos
        └── styles/         hojas de estilo CSS (variables, base, layout, ui, crud, workspace)
```

## Variables de entorno

Cada servicio incluye un archivo `.env.example` (plantilla). Hay que copiarlo como `.env` (backend) y
`.env.local` (frontend) y ajustar los valores (por ejemplo, la contraseña de PostgreSQL de cada equipo).
Los archivos `.env` y `.env.local` NO se suben a GitHub.

**`backend/.env`**

| Variable | Valor asignado | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto del API REST |
| `DB_HOST` | `localhost` | Servidor de PostgreSQL |
| `DB_PORT` | `5432` | Puerto de PostgreSQL |
| `DB_NAME` | `habitosapp_tarea2` | Nombre de la base de datos |
| `DB_USER` | `postgres` | Usuario de PostgreSQL |
| `DB_PASSWORD` | `postgres` | Contraseña de PostgreSQL (cambiarla por la de cada equipo) |

**`frontend/.env.local`**

| Variable | Valor asignado | Descripción |
|---|---|---|
| `FRONTEND_PORT` | `3001` | Puerto del servidor del frontend |
| `NEXT_PUBLIC_API_URL` | `/backend-api` | Ruta base que usa el navegador para llamar al API (pasa por el proxy de Next.js) |
| `BACKEND_URL` | `http://localhost:3000` | URL del backend; solo la usa el servidor de Next.js para el proxy |

> Tras modificar cualquiera de estos archivos hay que reiniciar el servidor correspondiente.

## Puesta en marcha

1. **Base de datos** (PostgreSQL 13+):
   ```bash
   createdb habitosapp_tarea2
   psql -d habitosapp_tarea2 -f database/tarea2_schema.sql
   ```
2. **Backend** (puerto 3000):
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. **Frontend** (puerto 3001):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Abrir http://localhost:3001

Más detalles del frontend (rutas, estructura y diseño) en [`frontend/README.md`](frontend/README.md).
