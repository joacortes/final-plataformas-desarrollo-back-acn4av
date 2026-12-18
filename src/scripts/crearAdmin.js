require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../config/database");

async function crearAdmin() {
    try {
        const password = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await pool.execute(
            `INSERT INTO usuarios
            (nombre, email, password, rol_id, debe_cambiar_password)
            VALUES (?, ?, ?, ?, ?)`,
            [
                "Administrador",
                "admin@seguros.com",
                password,
                1,
                true
            ]
        );

        console.log("Administrador creado correctamente");

    } catch (error) {
        console.error(error.message);
    } finally {
        await pool.end();
    }
}

crearAdmin();