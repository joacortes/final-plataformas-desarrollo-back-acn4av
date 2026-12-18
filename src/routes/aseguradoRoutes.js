const express = require("express");
const aseguradoController = require("../controllers/aseguradoController");

const {
    verificarToken,
    verificarPassword
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(verificarToken);
router.use(verificarPassword);

router.get("/", aseguradoController.listar);

router.post("/", aseguradoController.crear);

router.delete("/:id", aseguradoController.desactivar);

module.exports = router;