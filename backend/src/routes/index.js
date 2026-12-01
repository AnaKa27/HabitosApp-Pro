const { Router } = require("express");

const authRoutes = require("./auth.routes");
const usuarioRoutes = require("./usuario.routes");
const registroRoutes = require("./registro.routes");
const categoriaHabitoRoutes = require("./categoriaHabito.routes");
const habitoRoutes = require("./habito.routes");
const ejercicioRoutes = require("./ejercicio.routes");
const alimentoRoutes = require("./alimento.routes");

const router = Router();

router.use("/auth", authRoutes);
router.use("/usuarios", usuarioRoutes);
router.use("/registros-habito", registroRoutes);
router.use("/categorias-habito", categoriaHabitoRoutes);
router.use("/habitos", habitoRoutes);
router.use("/ejercicios", ejercicioRoutes);
router.use("/alimentos", alimentoRoutes);

module.exports = router;
