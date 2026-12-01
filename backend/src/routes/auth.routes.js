const { Router } = require("express");
const controller = require("../controllers/auth.controller");
const { authenticate } = require("../middlewares/auth.middleware");

const router = Router();

// Públicas: inician o renuevan la sesión.
router.post("/login", controller.login);      // POST /api/auth/login
router.post("/refresh", controller.refresh);  // POST /api/auth/refresh

// Requieren sesión (access token válido).
router.post("/logout", authenticate, controller.logout); // POST /api/auth/logout
router.get("/me", authenticate, controller.me);          // GET  /api/auth/me

module.exports = router;
