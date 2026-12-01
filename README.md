# HabitosApp Pro

Plataforma web para la gestión, seguimiento y mantenimiento de hábitos saludables.
Incluye autenticación con **JWT** (access y refresh token), contraseñas cifradas con **bcrypt**, cuatro roles
con permisos y gestión de usuarios.

**Stack:** PostgreSQL · Node.js + Express · Next.js

## Roles y permisos

| Rol | Funcionalidad exclusiva | Otros roles |
|---|---|---|
| `administrador` | Gestiona el catálogo de hábitos (categorías y hábitos) y los usuarios | Solo consulta |
| `nutricionista` | Gestiona alimentos | Solo consulta |
| `entrenador` | Gestiona ejercicios | Solo consulta |
| `usuario` | Registra su seguimiento de hábitos (solo sus propios registros) | Sin acceso a registros ajenos |

Las cuentas las crea el administrador (no hay autorregistro). Cualquier usuario autenticado puede consultar los catálogos.
Sin sesión el API responde **401**; con sesión pero sin permiso, **403**.

## Estructura del repositorio

```
HabitosApp-Pro/
├── backend/               API REST (Express + PostgreSQL)
│   ├── server.js
│   ├── .env.example       plantilla de variables (se copia como .env)
│   ├── scripts/           seed-admin.js (primer administrador) · seed-demo.js (cuentas de prueba)
│   ├── tests/             pruebas automáticas de autenticación (npm test)
│   └── src/
│       ├── config/        db.js (PostgreSQL) · auth.js (JWT y bcrypt desde variables de entorno)
│       ├── middlewares/   auth.middleware.js: authenticate y authorizeRoles
│       ├── routes/        /api/auth · /api/usuarios · /api/registros-habito · catálogos
│       ├── controllers/   validaciones y códigos de estado
│       ├── models/        consultas SQL parametrizadas
│       └── utils/         tokens.js (JWT) · manejo de errores de PostgreSQL
├── database/
│   ├── tarea2_schema.sql  categorías, hábitos, ejercicios y alimentos
│   └── tarea4/            01_auth.sql · 03_registros_habito.sql
├── frontend/              Interfaz (Next.js): login, sesión, guardas de ruta, menú por rol
├── qa/                    pruebas de acceso (401 y 403) contra el API en marcha
└── docs/                  informe, diagramas y guion del video
```

## Puesta en marcha

Requisitos: Node.js 20.6 o superior y PostgreSQL 13 o superior.

1. **Base de datos**
   ```bash
   createdb habitosapp_tarea2
   psql -d habitosapp_tarea2 -f database/tarea2_schema.sql
   psql -d habitosapp_tarea2 -f database/tarea4/01_auth.sql
   psql -d habitosapp_tarea2 -f database/tarea4/03_registros_habito.sql
   ```
2. **Backend** (puerto 3000)
   ```bash
   cd backend
   npm install
   cp .env.example .env     # completar DB_PASSWORD, los dos secretos JWT y las claves de los seeds
   npm run seed:admin       # crea el primer administrador
   npm run seed:demo        # (opcional) una cuenta de prueba por cada rol restante
   npm run dev
   ```
   Para generar cada secreto JWT:
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
   (`JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` deben ser distintos; sin ellos el servidor no arranca).
3. **Frontend** (puerto 3001)
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```
   Abrir http://localhost:3001 e iniciar sesión con el administrador del seed.

Los archivos `.env` y `.env.local` **no se suben** a GitHub (están en `.gitignore`).

## Variables de entorno

**`backend/.env`**

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del API (3000) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexión a PostgreSQL |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Secretos de firma de los tokens (distintos entre sí) |
| `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES` | Vigencia de los tokens (`15m` y `7d`). Con `20s` se prueba la renovación automática |
| `BCRYPT_ROUNDS` | Rondas de bcrypt (10) |
| `SEED_ADMIN_NOMBRE`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Primer administrador (`npm run seed:admin`) |
| `SEED_DEMO_PASSWORD` | Clave común de las cuentas de prueba (`npm run seed:demo`) |

**`frontend/.env.local`**

| Variable | Descripción |
|---|---|
| `FRONTEND_PORT` | Puerto del frontend (3001) |
| `NEXT_PUBLIC_API_URL` | Ruta base del API para el navegador (`/backend-api`, pasa por el proxy de Next.js) |
| `BACKEND_URL` | URL del backend; solo la usa el servidor de Next.js |

> Tras modificar cualquiera de estos archivos hay que reiniciar el servidor correspondiente.

## API

| Ruta | Acceso |
|---|---|
| `POST /api/auth/login`, `POST /api/auth/refresh` | Público |
| `POST /api/auth/logout`, `GET /api/auth/me` | Cualquier rol autenticado |
| `/api/usuarios` (GET, POST, PUT, PATCH `/:id/rol`, DELETE) | `administrador` |
| `/api/categorias-habito`, `/api/habitos` | GET: cualquier rol · POST, PUT, DELETE: `administrador` |
| `/api/alimentos` | GET: cualquier rol · POST, PUT, DELETE: `nutricionista` |
| `/api/ejercicios` | GET: cualquier rol · POST, PUT, DELETE: `entrenador` |
| `/api/registros-habito` (POST, GET, GET `/:id`) | `usuario`, solo sus propios registros |

Respuestas: éxito `{ "data": ... }`, error `{ "error": "mensaje" }`. Token vencido: `401` con `"codigo": "TOKEN_EXPIRED"`.
La tabla completa de endpoints está en el informe (`docs/`).

## Pruebas

```bash
cd backend && npm test                      # lógica de autenticación y middlewares
cd qa
cp qa.env.example qa.env                    # completar correos y claves
node --env-file=qa.env qa-roles.mjs         # 401 y 403 por rol contra el API en marcha
```
El script genera `resultados_qa.md` y `resultados_qa.csv`. Los comandos `curl` para las capturas están en `qa/comandos_curl.md`.

## Documentación

- `docs/Informe_Tarea4_HabitosAppPro.pdf` (y `.docx`): informe de la entrega.
- `docs/diagramas/`: diagrama entidad-relación y casos de uso cero.
- `docs/video/Guion_Largo_Video_Tarea4.docx`: guion de la demostración (14 minutos).

Más detalles del frontend en [`frontend/README.md`](frontend/README.md).
