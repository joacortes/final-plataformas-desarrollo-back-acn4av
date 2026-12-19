const polizaModel = require("../models/polizaModel");
const aseguradoModel = require("../models/aseguradoModel");
const coberturaModel = require("../models/coberturaModel");

exports.listar = async (req, res) => {
    try {
        const polizas = await polizaModel.listar(req.usuario);

        return res.status(200).json(polizas);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.crear = async (req, res) => {
    try {
        const {
            aseguradoId,
            coberturaId,
            patente,
            marca,
            modelo,
            anio,
            sumaAsegurada,
            vigenciaDesde,
            vigenciaHasta,
            comision
        } = req.body;

        if (
            !aseguradoId ||
            !coberturaId ||
            typeof patente !== "string" ||
            typeof marca !== "string" ||
            typeof modelo !== "string" ||
            !patente.trim() ||
            !marca.trim() ||
            !modelo.trim() ||
            !anio ||
            !sumaAsegurada ||
            !vigenciaDesde ||
            !vigenciaHasta ||
            comision == null ||
            comision === ""
        ) {
            return res.status(400).json({
                mensaje: "Debe completar todos los campos"
            });
        }

        if (
            !Number.isSafeInteger(Number(aseguradoId)) ||
            Number(aseguradoId) <= 0 ||
            !Number.isSafeInteger(Number(coberturaId)) ||
            Number(coberturaId) <= 0
        ) {
            return res.status(400).json({
                mensaje: "Asegurado o cobertura inválidos"
            });
        }

        if (
            patente.trim().length > 15 ||
            marca.trim().length > 50 ||
            modelo.trim().length > 100
        ) {
            return res.status(400).json({
                mensaje: "Datos del vehículo inválidos"
            });
        }

        const anioVehiculo = Number(anio);
        const suma = Number(sumaAsegurada);
        const porcentajeComision = Number(comision);

        if (
            !Number.isInteger(anioVehiculo) ||
            anioVehiculo < 1900 ||
            anioVehiculo > new Date().getFullYear() + 1
        ) {
            return res.status(400).json({
                mensaje: "Año del vehículo inválido"
            });
        }

        if (
            !Number.isFinite(suma) ||
            suma <= 0 ||
            suma > 9999999999999.99
        ) {
            return res.status(400).json({
                mensaje: "Suma asegurada inválida"
            });
        }

        if (
            !Number.isFinite(porcentajeComision) ||
            porcentajeComision < 0 ||
            porcentajeComision > 100
        ) {
            return res.status(400).json({
                mensaje: "La comisión debe estar entre 0 y 100"
            });
        }

        const asegurado = await aseguradoModel.buscarPorId(
            Number(aseguradoId)
        );

        if (!asegurado || !asegurado.activo) {
            return res.status(400).json({
                mensaje: "El asegurado no existe o está inactivo"
            });
        }

        const cobertura = await coberturaModel.buscarPorId(
            Number(coberturaId)
        );

        if (!cobertura) {
            return res.status(400).json({
                mensaje: "La cobertura no existe"
            });
        }

        const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;

        if (
            typeof vigenciaDesde !== "string" ||
            typeof vigenciaHasta !== "string" ||
            !formatoFecha.test(vigenciaDesde) ||
            !formatoFecha.test(vigenciaHasta)
        ) {
            return res.status(400).json({
                mensaje: "Formato de vigencia inválido"
            });
        }

        const fechaDesde = new Date(vigenciaDesde);
        const fechaHasta = new Date(vigenciaHasta);

        if (
            Number.isNaN(fechaDesde.getTime()) ||
            Number.isNaN(fechaHasta.getTime()) ||
            fechaDesde.toISOString().slice(0, 10) !== vigenciaDesde ||
            fechaHasta.toISOString().slice(0, 10) !== vigenciaHasta
        ) {
            return res.status(400).json({
                mensaje: "Fechas inválidas"
            });
        }

        const diferenciaMilisegundos =
            fechaHasta - fechaDesde;

        const diasVigencia = Math.ceil(
            diferenciaMilisegundos / (1000 * 60 * 60 * 24)
        );

        if (diasVigencia <= 0) {
            return res.status(400).json({
                mensaje: "La fecha de vencimiento debe ser posterior al inicio"
            });
        }

        const tasa = Number(cobertura.tasa);

        const prima = Math.round(
            suma * tasa / 1000 * diasVigencia / 365
        );

        const importeComision = Math.round(
            prima * porcentajeComision / 100
        );

        if (
            !Number.isFinite(prima) ||
            prima > 9999999999999.99 ||
            importeComision > 9999999999999.99
        ) {
            return res.status(400).json({
                mensaje: "Los importes calculados superan el límite permitido"
            });
        }

        const nuevaPoliza = {
            aseguradoId: asegurado.id,
            productorId: req.usuario.id,
            coberturaId: cobertura.id,
            patente: patente.trim().toUpperCase(),
            marca: marca.trim(),
            modelo: modelo.trim(),
            anio: anioVehiculo,
            sumaAsegurada: suma,
            tasa,
            vigenciaDesde,
            vigenciaHasta,
            prima,
            comision: porcentajeComision,
            importeComision
        };

        const resultado = await polizaModel.crear(nuevaPoliza);

        return res.status(201).json({
            mensaje: "Póliza emitida correctamente",
            poliza: {
                ...nuevaPoliza,
                id: resultado.id,
                numero: resultado.numero,
                asegurado: asegurado.nombre,
                productorNombre: req.usuario.nombre,
                cobertura: cobertura.nombre,
                ramo: "Automotor",
                estado: "Activa"
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};

exports.anular = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID inválido"
            });
        }

        const poliza = await polizaModel.buscarPorId(id);

        if (!poliza) {
            return res.status(404).json({
                mensaje: "Póliza no encontrada"
            });
        }

        if (
            req.usuario.rol === "productor" &&
            poliza.productor_id !== req.usuario.id
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para anular esta póliza"
            });
        }

        if (poliza.estado === "Anulada") {
            return res.status(409).json({
                mensaje: "La póliza ya se encuentra anulada"
            });
        }

        const filasAfectadas = await polizaModel.anular(
            id,
            req.usuario
        );

        if (filasAfectadas === 0) {
            return res.status(409).json({
                mensaje: "No se pudo anular la póliza"
            });
        }

        return res.status(200).json({
            mensaje: "Póliza anulada correctamente"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error interno del servidor"
        });
    }
};