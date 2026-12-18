const usuarioModel = require("../models/usuarioModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensaje: "Debe ingresar email y contraseña"
            });
        }

        const usuario = await usuarioModel.buscarPorEmail(email);

        if (!usuario || !usuario.activo) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        return res.status(200).json({
            mensaje: "Inicio de sesión exitoso",
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                debeCambiarPassword: Boolean(
                    usuario.debe_cambiar_password
                )
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.cambiarPassword = async (req, res) => {
    try {
        const { passwordActual, passwordNueva } = req.body;

        if (
            typeof passwordActual !== "string" ||
            typeof passwordNueva !== "string" ||
            !passwordActual ||
            !passwordNueva
        ) {
            return res.status(400).json({
                mensaje: "Debe completar todos los campos"
            });
        }

        if (
            passwordNueva.length < 8 ||
            Buffer.byteLength(passwordNueva, "utf8") > 72
        ) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener al menos 8 caracteres y no superar los 72 bytes"
            });
        }

        const usuario = await usuarioModel.buscarPorId(
            req.usuario.id
        );

        const passwordValida = await bcrypt.compare(
            passwordActual,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(400).json({
                mensaje: "La contraseña actual es incorrecta"
            });
        }

        const mismaPassword = await bcrypt.compare(
            passwordNueva,
            usuario.password
        );

        if (mismaPassword) {
            return res.status(400).json({
                mensaje: "La nueva contraseña debe ser diferente"
            });
        }

        const passwordHash = await bcrypt.hash(
            passwordNueva,
            10
        );

        await usuarioModel.actualizarPassword(
            usuario.id,
            passwordHash
        );

        return res.status(200).json({
            mensaje: "Contraseña actualizada correctamente",
            debeCambiarPassword: false
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};