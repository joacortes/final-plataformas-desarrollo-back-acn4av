const aseguradoModel = require("../models/aseguradoModel");

exports.listar = async (req, res) => {
    try {
        const asegurados = await aseguradoModel.listar();

        return res.status(200).json(asegurados);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.crear = async (req, res) => {
    try {
        const { nombre, dni, email, telefono, domicilio } = req.body;

        if (
            typeof nombre !== "string" ||
            typeof dni !== "string" ||
            !nombre.trim() ||
            !dni.trim()
        ) {
            return res.status(400).json({
                mensaje: "Debe completar el nombre y el DNI"
            });
        }

        const nombreNormalizado = nombre.trim();
        const dniNormalizado = dni.trim();

        if (
            nombreNormalizado.length > 100 ||
            !/^\d{7,8}$/.test(dniNormalizado)
        ) {
            return res.status(400).json({
                mensaje: "Nombre o DNI inválido"
            });
        }

        if (
            email != null &&
            (
                typeof email !== "string" ||
                email.length > 150 ||
                (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
            )
        ) {
            return res.status(400).json({
                mensaje: "Email inválido"
            });
        }

        if (
            telefono != null &&
            (typeof telefono !== "string" || telefono.length > 30)
        ) {
            return res.status(400).json({
                mensaje: "Teléfono inválido"
            });
        }

        if (
            domicilio != null &&
            (typeof domicilio !== "string" || domicilio.length > 200)
        ) {
            return res.status(400).json({
                mensaje: "Domicilio inválido"
            });
        }

        const aseguradoExistente =
            await aseguradoModel.buscarPorDni(dniNormalizado);

        if (aseguradoExistente) {
            return res.status(409).json({
                mensaje: "El DNI ya se encuentra registrado"
            });
        }

        const id = await aseguradoModel.crear(
            nombreNormalizado,
            dniNormalizado,
            email?.trim() || null,
            telefono?.trim() || null,
            domicilio?.trim() || null
        );

        return res.status(201).json({
            mensaje: "Asegurado creado correctamente",
            asegurado: {
                id,
                nombre: nombreNormalizado,
                dni: dniNormalizado,
                email: email?.trim() || null,
                telefono: telefono?.trim() || null,
                domicilio: domicilio?.trim() || null
            }
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "El DNI ya se encuentra registrado"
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

        const filasAfectadas =
            await aseguradoModel.desactivar(id);

        if (filasAfectadas === 0) {
            return res.status(404).json({
                mensaje: "Asegurado no encontrado o inactivo"
            });
        }

        return res.status(200).json({
            mensaje: "Asegurado desactivado correctamente"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};