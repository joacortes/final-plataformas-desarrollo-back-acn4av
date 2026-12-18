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

exports.listar = async () => {
    const [usuarios] = await pool.execute(
        `SELECT usuarios.id,
                usuarios.nombre,
                usuarios.email,
                roles.nombre AS rol,
                usuarios.debe_cambiar_password
         FROM usuarios
         INNER JOIN roles ON usuarios.rol_id = roles.id
         WHERE usuarios.activo = TRUE
         ORDER BY usuarios.id`
    );

    return usuarios;
};

exports.buscarRol = async (nombre) => {
    const [roles] = await pool.execute(
        "SELECT id FROM roles WHERE nombre = ?",
        [nombre]
    );

    return roles[0];
};

exports.crear = async (nombre, email, password, rolId) => {
    const [resultado] = await pool.execute(
        `INSERT INTO usuarios
         (nombre, email, password, rol_id, debe_cambiar_password)
         VALUES (?, ?, ?, ?, TRUE)`,
        [nombre, email, password, rolId]
    );

    return resultado.insertId;
};

exports.desactivar = async (id) => {
    const [resultado] = await pool.execute(
        `UPDATE usuarios
         SET activo = FALSE
         WHERE id = ? AND activo = TRUE`,
        [id]
    );

    return resultado.affectedRows;
};