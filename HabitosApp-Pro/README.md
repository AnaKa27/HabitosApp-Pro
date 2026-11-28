# HabitosApp-Pro
Plataforma web para la gestión, seguimiento y mantenimiento de hábitos saludables.

## Estructura del repositorio

```
HabitosApp-Pro/
├── backend/        API REST (Node.js + Express + PostgreSQL) — Tarea 2
│   ├── server.js
│   ├── .env                variables de entorno del backend (con valores asignados)
│   └── src/
│       ├── config/         conexión a PostgreSQL (db.js)
│       ├── routes/         rutas /api/...
│       ├── controllers/    validaciones y códigos de estado
│       ├── models/         consultas SQL parametrizadas
│       └── utils/          manejo de errores de PostgreSQL
├── database/
│   └── tarea2_schema.sql   tablas, llaves, restricciones y datos de prueba
└── frontend/       Interfaz web (Next.js + CSS tradicional) — Tarea 3
    ├── .env.local          variables de entorno del frontend (con valores asignados)
    └── src/
        ├── app/            rutas de Next.js (una carpeta por módulo)
        ├── components/     ui/ · layout/ · crud/ (componentes reutilizables)
        ├── hooks/
        ├── lib/            cliente del API y configuración de los módulos
        └── styles/         hojas de estilo CSS (variables, base, layout, ui, crud, workspace)
```

## Variables de entorno

No se usan archivos `.env.example`: los archivos de entorno ya vienen creados con valores asignados,
listos para ejecutar en local. Solo hay que ajustarlos si la configuración de cada equipo es distinta
(por ejemplo, la contraseña de PostgreSQL).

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
