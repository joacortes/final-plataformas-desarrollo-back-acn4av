const pool = require("../config/database");

exports.buscarPorEmail = async (email) => {
    const [usuarios] = await pool.execute(
        `SELECT usuarios.*, roles.nombre AS rol
         FROM usuarios
         INNER JOIN roles ON usuarios.rol_id = roles.id
         WHERE usuarios.email = ?`,
        [email]
    );

    return usuarios[0];
};

exports.buscarPorId = async (id) => {
    const [usuarios] = await pool.execute(
        `SELECT usuarios.*, roles.nombre AS rol
         FROM usuarios
         INNER JOIN roles ON usuarios.rol_id = roles.id
         WHERE usuarios.id = ?`,
        [id]
    );

    return usuarios[0];
};

exports.actualizarPassword = async (id, password) => {
    const [resultado] = await pool.execute(
        `UPDATE usuarios
         SET password = ?,
             debe_cambiar_password = FALSE
         WHERE id = ?`,
        [password, id]
    );

    return resultado;
};