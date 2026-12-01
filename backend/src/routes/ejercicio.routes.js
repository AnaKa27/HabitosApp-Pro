const { Router } = require("express");
const controller = require("../controllers/ejercicio.controller");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Todas las rutas exigen sesión válida (access token). Sin token, inválido o vencido: 401.
router.use(authenticate);

// Rutas montadas en /api/ejercicios
// Consultar: cualquier rol autenticado. Crear, editar y eliminar: solo "entrenador" (otro rol: 403).
router.get("/", controller.getAll);                                // GET    /api/ejercicios
router.get("/:id", controller.getById);                            // GET    /api/ejercicios/:id
router.post("/", authorizeRoles("entrenador"), controller.create);         // POST   /api/ejercicios
router.put("/:id", authorizeRoles("entrenador"), controller.update);       // PUT    /api/ejercicios/:id
router.delete("/:id", authorizeRoles("entrenador"), controller.remove);    // DELETE /api/ejercicios/:id

module.exports = router;
