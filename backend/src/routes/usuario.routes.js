const { Router } = require("express");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Módulo de gestión de usuarios: exclusivo del administrador.
// Sin sesión responde 401 y con otro rol, 403. Los endpoints del CRUD se
// registran aquí debajo (GET, POST, PUT, PATCH /:id/rol y DELETE).
router.use(authenticate, authorizeRoles("administrador"));

module.exports = router;
