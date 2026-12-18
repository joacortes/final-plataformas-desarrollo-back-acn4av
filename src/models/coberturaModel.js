const pool = require("../config/database");

exports.listar = async () => {
    const [coberturas] = await pool.execute(
        `SELECT id, nombre, tasa
         FROM coberturas
         ORDER BY id`
    );

    return coberturas;
};

exports.buscarPorId = async (id) => {
    const [coberturas] = await pool.execute(
        "SELECT * FROM coberturas WHERE id = ?",
        [id]
    );

    return coberturas[0];
};