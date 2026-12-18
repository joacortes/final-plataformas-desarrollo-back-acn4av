const express = require("express");
const coberturaController = require("../controllers/coberturaController");

const {
    verificarToken,
    verificarPassword
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(verificarToken);
router.use(verificarPassword);

router.get("/", coberturaController.listar);

module.exports = router;