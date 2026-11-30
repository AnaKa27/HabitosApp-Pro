const { Router } = require("express");
const controller = require("../controllers/usuario.controller");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Todo /api/usuarios es exclusivo del administrador (401 sin token, 403 con otro rol).
router.use(authenticate, authorizeRoles("administrador"));

router.get("/", controller.getAll);              // GET    /api/usuarios
router.get("/:id", controller.getById);          // GET    /api/usuarios/:id
router.post("/", controller.create);             // POST   /api/usuarios
router.put("/:id", controller.update);           // PUT    /api/usuarios/:id  (nombre, email, activo)
router.patch("/:id/rol", controller.updateRol);  // PATCH  /api/usuarios/:id/rol
router.delete("/:id", controller.remove);        // DELETE /api/usuarios/:id

module.exports = router;
