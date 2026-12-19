const pool = require("../config/database");

exports.obtenerResumen = async (usuario) => {

    const [asegurados] = await pool.execute(
        `SELECT COUNT(*) AS total
         FROM asegurados
         WHERE activo = TRUE`
    );

    let sql = `
        SELECT
            COUNT(CASE WHEN estado = 'Activa' THEN 1 END)
                AS polizasActivas,

            COUNT(CASE WHEN estado = 'Anulada' THEN 1 END)
                AS polizasAnuladas,

            COALESCE(SUM(
                CASE WHEN estado = 'Activa'
                THEN prima ELSE 0 END
            ), 0) AS primaTotal,

            COALESCE(SUM(
                CASE WHEN estado = 'Activa'
                THEN importe_comision ELSE 0 END
            ), 0) AS comisionesTotales

        FROM polizas
    `;

    const parametros = [];

    if (usuario.rol === "productor") {
        sql += " WHERE productor_id = ?";
        parametros.push(usuario.id);
    }

    const [resumen] = await pool.execute(
        sql,
        parametros
    );

    return {
        totalAsegurados: Number(asegurados[0].total),
        polizasActivas: Number(resumen[0].polizasActivas),
        polizasAnuladas: Number(resumen[0].polizasAnuladas),
        primaTotal: Number(resumen[0].primaTotal),
        comisionesTotales: Number(resumen[0].comisionesTotales)
    };
};