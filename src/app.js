require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/database");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensaje: "API de SegurosApp funcionando"
    });
});

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        await pool.query("SELECT 1");

        console.log("Conexión exitosa con MySQL");

        app.listen(PORT, () => {
            console.log(`Servidor iniciado en el puerto ${PORT}`);
        });

    } catch (error) {
        console.error("Error al conectar con MySQL:", error.message);
        process.exit(1);
    }
}

iniciarServidor();