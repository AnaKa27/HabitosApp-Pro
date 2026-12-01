const { Router } = require("express");
const controller = require("../controllers/categoriaHabito.controller");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Todas las rutas exigen sesión válida (access token). Sin token, inválido o vencido: 401.
router.use(authenticate);

// Rutas montadas en /api/categorias-habito
// Consultar: cualquier rol autenticado. Crear, editar y eliminar: solo "administrador" (otro rol: 403).
router.get("/", controller.getAll);                                // GET    /api/categorias-habito
router.get("/:id", controller.getById);                            // GET    /api/categorias-habito/:id
router.post("/", authorizeRoles("administrador"), controller.create);         // POST   /api/categorias-habito
router.put("/:id", authorizeRoles("administrador"), controller.update);       // PUT    /api/categorias-habito/:id
router.delete("/:id", authorizeRoles("administrador"), controller.remove);    // DELETE /api/categorias-habito/:id

module.exports = router;
