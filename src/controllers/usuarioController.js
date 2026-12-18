const usuarioModel = require("../models/usuarioModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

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

exports.listar = async (req, res) => {
    try {
        const usuarios = await usuarioModel.listar();

        return res.status(200).json(usuarios);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.crear = async (req, res) => {
    try {
        const { nombre, email, rol } = req.body;

        if (
            typeof nombre !== "string" ||
            typeof email !== "string" ||
            !nombre.trim() ||
            !email.trim() ||
            !rol
        ) {
            return res.status(400).json({
                mensaje: "Debe completar todos los campos"
            });
        }

        const nombreNormalizado = nombre.trim();
        const emailNormalizado = email.trim().toLowerCase();

        if (
            nombreNormalizado.length > 100 ||
            emailNormalizado.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
        ) {
            return res.status(400).json({
                mensaje: "Nombre o email inválido"
            });
        }

        if (rol !== "admin" && rol !== "productor") {
            return res.status(400).json({
                mensaje: "Rol inválido"
            });
        }

        const usuarioExistente =
            await usuarioModel.buscarPorEmail(emailNormalizado);

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: "El email ya se encuentra registrado"
            });
        }

        const rolEncontrado = await usuarioModel.buscarRol(rol);

        if (!rolEncontrado) {
            return res.status(400).json({
                mensaje: "El rol no existe"
            });
        }

        const passwordTemporal = crypto
            .randomBytes(12)
            .toString("hex");

        const passwordHash = await bcrypt.hash(
            passwordTemporal,
            10
        );

        const id = await usuarioModel.crear(
            nombreNormalizado,
            emailNormalizado,
            passwordHash,
            rolEncontrado.id
        );

        return res.status(201).json({
            mensaje: "Usuario creado correctamente",
            usuario: {
                id,
                nombre: nombreNormalizado,
                email: emailNormalizado,
                rol,
                debeCambiarPassword: true
            },
            passwordTemporal
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "El email ya se encuentra registrado"
            });
        }

        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.desactivar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID inválido"
            });
        }

        if (id === req.usuario.id) {
            return res.status(400).json({
                mensaje: "No puede desactivar su propio usuario"
            });
        }

        const filasAfectadas = await usuarioModel.desactivar(id);

        if (filasAfectadas === 0) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado o inactivo"
            });
        }

        return res.status(200).json({
            mensaje: "Usuario desactivado correctamente"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};