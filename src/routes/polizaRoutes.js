const express = require("express");
const polizaController = require("../controllers/polizaController");

const {
    verificarToken,
    verificarPassword
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(verificarToken);
router.use(verificarPassword);

router.get("/", polizaController.listar);

router.post("/", polizaController.crear);

router.patch("/:id/anular", polizaController.anular);

module.exports = router;