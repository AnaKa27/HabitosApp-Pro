const { Router } = require("express");
const controller = require("../controllers/alimento.controller");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Todas las rutas exigen sesión válida (access token). Sin token, inválido o vencido: 401.
router.use(authenticate);

// Rutas montadas en /api/alimentos
// Consultar: cualquier rol autenticado. Crear, editar y eliminar: solo "nutricionista" (otro rol: 403).
router.get("/", controller.getAll);                                // GET    /api/alimentos
router.get("/:id", controller.getById);                            // GET    /api/alimentos/:id
router.post("/", authorizeRoles("nutricionista"), controller.create);         // POST   /api/alimentos
router.put("/:id", authorizeRoles("nutricionista"), controller.update);       // PUT    /api/alimentos/:id
router.delete("/:id", authorizeRoles("nutricionista"), controller.remove);    // DELETE /api/alimentos/:id

module.exports = router;
