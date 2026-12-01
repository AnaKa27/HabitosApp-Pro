const { Router } = require("express");
const { authenticate, authorizeRoles } = require("../middlewares/auth.middleware");

const router = Router();

// Seguimiento de hábitos: solo el rol "usuario" y siempre sobre sus propios registros.
// Sin sesión responde 401 y con otro rol, 403. Los endpoints (POST, GET y GET /:id)
// se registran aquí debajo.
router.use(authenticate, authorizeRoles("usuario"));

module.exports = router;
