const coberturaModel = require("../models/coberturaModel");

exports.listar = async (req, res) => {
    try {
        const coberturas = await coberturaModel.listar();

        return res.status(200).json(coberturas);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};