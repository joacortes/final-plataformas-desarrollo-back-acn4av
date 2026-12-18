const pool = require("../config/database");

exports.listar = async () => {
    const [asegurados] = await pool.execute(
        `SELECT id, nombre, dni, email, telefono, domicilio
         FROM asegurados
         WHERE activo = TRUE
         ORDER BY nombre`
    );

    return asegurados;
};

exports.buscarPorDni = async (dni) => {
    const [asegurados] = await pool.execute(
        "SELECT * FROM asegurados WHERE dni = ?",
        [dni]
    );

    return asegurados[0];
};

exports.buscarPorId = async (id) => {
    const [asegurados] = await pool.execute(
        "SELECT * FROM asegurados WHERE id = ?",
        [id]
    );

    return asegurados[0];
};

exports.crear = async (nombre, dni, email, telefono, domicilio) => {
    const [resultado] = await pool.execute(
        `INSERT INTO asegurados
         (nombre, dni, email, telefono, domicilio)
         VALUES (?, ?, ?, ?, ?)`,
        [nombre, dni, email, telefono, domicilio]
    );

    return resultado.insertId;
};

exports.desactivar = async (id) => {
    const [resultado] = await pool.execute(
        `UPDATE asegurados
         SET activo = FALSE
         WHERE id = ? AND activo = TRUE`,
        [id]
    );

    return resultado.affectedRows;
};