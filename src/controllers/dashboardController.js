const dashboardModel = require("../models/dashboardModel");

exports.obtenerResumen = async (req, res) => {
    try {
        const resumen = await dashboardModel.obtenerResumen(
            req.usuario
        );

        return res.status(200).json(resumen);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};