const pool = require("../config/database");

exports.listar = async (usuario) => {

    let sql = `
        SELECT
            p.id,
            p.numero,
            p.asegurado_id AS aseguradoId,
            a.nombre AS asegurado,
            p.productor_id AS productorId,
            u.nombre AS productorNombre,
            p.cobertura_id AS coberturaId,
            c.nombre AS cobertura,
            p.ramo,
            p.patente,
            p.marca,
            p.modelo,
            p.anio,
            p.suma_asegurada AS sumaAsegurada,
            p.tasa,
            DATE_FORMAT(p.vigencia_desde, '%Y-%m-%d') AS vigenciaDesde,
            DATE_FORMAT(p.vigencia_hasta, '%Y-%m-%d') AS vigenciaHasta,
            p.prima,
            p.comision,
            p.importe_comision AS importeComision,
            p.estado
        FROM polizas p
        INNER JOIN asegurados a ON p.asegurado_id = a.id
        INNER JOIN usuarios u ON p.productor_id = u.id
        INNER JOIN coberturas c ON p.cobertura_id = c.id
    `;

    const parametros = [];

    if (usuario.rol === "productor") {
        sql += " WHERE p.productor_id = ?";
        parametros.push(usuario.id);
    }

    sql += " ORDER BY p.id DESC";

    const [polizas] = await pool.execute(sql, parametros);

    return polizas;
};

exports.buscarPorId = async (id) => {
    const [polizas] = await pool.execute(
        "SELECT * FROM polizas WHERE id = ?",
        [id]
    );

    return polizas[0];
};

exports.crear = async (poliza) => {

    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const numeroTemporal =
            "TMP-" + require("crypto").randomBytes(12).toString("hex");

        const [resultado] = await conexion.execute(
            `INSERT INTO polizas (
                numero,
                asegurado_id,
                productor_id,
                cobertura_id,
                ramo,
                patente,
                marca,
                modelo,
                anio,
                suma_asegurada,
                tasa,
                vigencia_desde,
                vigencia_hasta,
                prima,
                comision,
                importe_comision,
                estado
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                numeroTemporal,
                poliza.aseguradoId,
                poliza.productorId,
                poliza.coberturaId,
                "Automotor",
                poliza.patente,
                poliza.marca,
                poliza.modelo,
                poliza.anio,
                poliza.sumaAsegurada,
                poliza.tasa,
                poliza.vigenciaDesde,
                poliza.vigenciaHasta,
                poliza.prima,
                poliza.comision,
                poliza.importeComision,
                "Activa"
            ]
        );

        const id = resultado.insertId;

        const numero = `POL-${String(id).padStart(4, "0")}`;

        await conexion.execute(
            "UPDATE polizas SET numero = ? WHERE id = ?",
            [numero, id]
        );

        await conexion.commit();

        return { id, numero };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
};

exports.anular = async (id, usuario) => {

    let sql = `
        UPDATE polizas
        SET estado = 'Anulada'
        WHERE id = ? AND estado = 'Activa'
    `;

    const parametros = [id];

    if (usuario.rol === "productor") {
        sql += " AND productor_id = ?";
        parametros.push(usuario.id);
    }

    const [resultado] = await pool.execute(
        sql,
        parametros
    );

    return resultado.affectedRows;
};