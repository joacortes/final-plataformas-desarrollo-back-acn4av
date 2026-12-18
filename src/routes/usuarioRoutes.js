const express = require("express");
const usuarioController = require("../controllers/usuarioController");

const {
    verificarToken,
    verificarRol,
    verificarPassword
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/login", usuarioController.login);

router.patch(
    "/cambiar-password",
    verificarToken,
    usuarioController.cambiarPassword
);

router.get("/perfil", verificarToken, (req, res) => {
    res.json(req.usuario);
});

router.get(
    "/admin",
    verificarToken,
    verificarRol("admin"),
    verificarPassword,
    (req, res) => {
        res.json({
            mensaje: "Acceso autorizado como administrador"
        });
    }
);

router.get(
    "/",
    verificarToken,
    verificarPassword,
    verificarRol("admin"),
    usuarioController.listar
);

router.post(
    "/",
    verificarToken,
    verificarPassword,
    verificarRol("admin"),
    usuarioController.crear
);

router.delete(
    "/:id",
    verificarToken,
    verificarPassword,
    verificarRol("admin"),
    usuarioController.desactivar
);

module.exports = router;