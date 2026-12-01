# Scripts de la Tarea 4

Se ejecutan en este orden sobre la base creada con `../tarea2_schema.sql`:

| Orden | Archivo | Contenido |
|---|---|---|
| 0 | `../tarea2_schema.sql` | categorías, hábitos, ejercicios y alimentos (con datos de prueba) |
| 1 | `01_auth.sql` | tablas `usuarios` y `refresh_tokens` |
| 3 | `03_registros_habito.sql` | tabla `registros_habito` (seguimiento de hábitos) |

El número 02 queda reservado. Las cuentas iniciales no se crean con SQL: se generan con
`npm run seed:admin` y `npm run seed:demo` (en `backend/`), que cifran la clave con bcrypt.
