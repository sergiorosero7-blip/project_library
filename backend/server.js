const express = require("express");
const cors = require("cors");
require("dotenv").config();

const librosRoutes = require("./routes/libros");
const usuariosRoutes = require("./routes/usuarios");
const prestamosRoutes = require("./routes/prestamos");
const loginRoutes = require("./routes/login");
const titulosRoutes = require("./routes/titulos");
const ejemplaresRoutes = require("./routes/ejemplares");

const app = express();
const FRONTEND_URLS = [
    process.env.FRONTEND_URL,
    "http://localhost:5500",
    "http://127.0.0.1:5500"
].filter(Boolean);

app.use(cors({
    origin: FRONTEND_URLS,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Servidor Biblioteca Virtual funcionando");
});

app.use("/api/libros", librosRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/prestamos", prestamosRoutes);
app.use("/api/login", loginRoutes);
app.use("/api/titulos", titulosRoutes);
app.use("/api/ejemplares", ejemplaresRoutes);

app.use((err, req, res, next) => {
    console.error("Error del servidor:", err);

    const statusCode = err.statusCode || 500;
    const mensaje = err.message || "Error interno del servidor";

    res.status(statusCode).json({
        mensaje
    });
});

app.use((req, res) => {
    res.status(404).json({ mensaje: "Ruta no encontrada" });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});