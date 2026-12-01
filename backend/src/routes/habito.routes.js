const { Router } = require("express");
const controller = require("../controllers/habito.controller");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Todas las rutas exigen sesión válida (access token). Sin token, inválido o vencido: 401.
router.use(authenticate);

// Rutas montadas en /api/habitos
// Consultar: cualquier rol autenticado. Crear, editar y eliminar: solo "administrador" (otro rol: 403).
router.get("/", controller.getAll);                                // GET    /api/habitos
router.get("/:id", controller.getById);                            // GET    /api/habitos/:id
router.post("/", authorizeRoles("administrador"), controller.create);         // POST   /api/habitos
router.put("/:id", authorizeRoles("administrador"), controller.update);       // PUT    /api/habitos/:id
router.delete("/:id", authorizeRoles("administrador"), controller.remove);    // DELETE /api/habitos/:id

module.exports = router;
