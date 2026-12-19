require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/database");
const usuarioRoutes = require("./routes/usuarioRoutes");
const aseguradoRoutes = require("./routes/aseguradoRoutes");
const coberturaRoutes = require("./routes/coberturaRoutes");
const polizaRoutes = require("./routes/polizaRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/asegurados", aseguradoRoutes);
app.use("/api/coberturas", coberturaRoutes);
app.use("/api/polizas", polizaRoutes);
app.use("/api/dashboard", dashboardRoutes);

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