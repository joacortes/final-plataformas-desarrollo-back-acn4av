const jwt = require("jsonwebtoken");
const usuarioModel = require("../models/usuarioModel");

exports.verificarToken = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            mensaje: "Token no proporcionado"
        });
    }

    const token = authorization.split(" ")[1];

    let datos;

    try {
        datos = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        return res.status(401).json({
            mensaje: "Token inválido o vencido"
        });
    }

    try {
        const usuario = await usuarioModel.buscarPorId(datos.id);

        if (!usuario || !usuario.activo) {
            return res.status(401).json({
                mensaje: "Usuario no autorizado"
            });
        }

        req.usuario = {
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol,
            debeCambiarPassword: Boolean(
                usuario.debe_cambiar_password
            )
        };

        next();

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.verificarRol = (rolPermitido) => {
    return (req, res, next) => {

        if (req.usuario.rol !== rolPermitido) {
            return res.status(403).json({
                mensaje: "No tiene permisos para realizar esta acción"
            });
        }

        next();
    };
};

exports.verificarPassword = (req, res, next) => {

    if (req.usuario.debeCambiarPassword) {
        return res.status(403).json({
            mensaje: "Debe cambiar su contraseña temporal",
            debeCambiarPassword: true
        });
    }

    next();
};