# Sección del informe · Gestión de usuarios (P2 · Carlos Ñañez Gonzalez)

## Responsabilidad
Módulo transversal **Gestión de usuarios** (solo rol `administrador`): API REST, pantallas del frontend, datos de prueba y diagrama ER final.

## Endpoints (`/api/usuarios`)
Todos exigen `Authorization: Bearer <access token>` y rol `administrador` (401 sin token o token inválido/vencido; 403 con cualquier otro rol).

| Método | Ruta | Propósito | Autenticación | Roles | Propiedad |
|---|---|---|---|---|---|
| GET | /api/usuarios | Listar usuarios | Access token | administrador | — |
| GET | /api/usuarios/:id | Consultar un usuario | Access token | administrador | — |
| POST | /api/usuarios | Crear usuario (clave hasheada con bcrypt) | Access token | administrador | — |
| PUT | /api/usuarios/:id | Editar nombre, email y estado (`activo`) | Access token | administrador | — |
| PATCH | /api/usuarios/:id/rol | Cambiar el rol | Access token | administrador | — |
| DELETE | /api/usuarios/:id | Eliminar usuario | Access token | administrador | — |

## Reglas de negocio y validaciones
- Email con formato válido, normalizado a minúsculas y único (**409** si se repite).
- Clave: mínimo 8 caracteres y máximo 72 bytes (límite de bcrypt); solo se define al crear.
- Rol: debe ser uno de `administrador`, `nutricionista`, `entrenador`, `usuario`.
- Un administrador **no puede** eliminar su cuenta, cambiarse el rol ni desactivarse (400): así el sistema nunca se queda sin administrador.
- Al desactivar un usuario se revocan sus refresh tokens (se cierra su sesión).
- Si el usuario tiene registros asociados (`registros_habito`), no se elimina (409) y se sugiere desactivarlo.
- `password_hash` nunca aparece en ninguna respuesta (los SELECT/RETURNING usan columnas explícitas).

## Frontend (`/usuarios`)
Listado, nuevo, editar y detalle reutilizando `ResourceList`, `ResourceForm` y `ResourceDetail`, envueltos en `RutaProtegida roles=["administrador"]`. La clave solo aparece al crear; el rol se elige en un selector (al editar se envía por `PATCH`); eliminar pide confirmación; en la propia cuenta el rol y el estado están bloqueados y no hay botón de eliminar.

## Datos de prueba (`database/tarea4/04_datos_prueba.sql`)
| Rol | Correo | Clave |
|---|---|---|
| administrador | admin.demo@habitos.test | Admin123* |
| nutricionista | nutricionista@habitos.test | Nutri123* |
| entrenador | entrenador@habitos.test | Entrena123* |
| usuario | usuario@habitos.test | Usuario123* |

Son claves de demostración; en la BD se guardan hasheadas con bcrypt. El script es idempotente (`ON CONFLICT (email) DO NOTHING`).

## Diagrama ER final
`docs/diagrama_er_final.png` (fuente Mermaid en `docs/diagrama_er_final.mmd`): `usuarios`, `refresh_tokens`, `registros_habito` y las 4 tablas anteriores.
