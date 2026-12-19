const express = require("express");
const dashboardController = require("../controllers/dashboardController");

const {
    verificarToken,
    verificarPassword
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(verificarToken);
router.use(verificarPassword);

router.get("/", dashboardController.obtenerResumen);

module.exports = router;