const conexion = require("../config/db");

// Obtener todos los libros
const obtenerLibros = (req, res) => {

    const sql = `
    SELECT
        titulos.id,
        titulos.isbn,
        titulos.titulo,
        titulos.autor,
        titulos.categoria,
        titulos.anio,
        COUNT(ejemplares.id) AS totalEjemplares,
        SUM(CASE WHEN ejemplares.estado = 'Disponible' THEN 1 ELSE 0 END) AS disponibles
    FROM titulos
    LEFT JOIN ejemplares ON ejemplares.id_titulo = titulos.id
    GROUP BY titulos.id
    ORDER BY titulos.id DESC
    `;

    conexion.query(sql, (error, resultados) => {

        if (error) {
            console.log("Error al obtener libros:", error);
            return res.status(500).json(error);
        }

        res.json(resultados);

    });

};

// Obtener un libro por ID
const obtenerLibro = (req, res) => {

    const { id } = req.params;

    const sql = "SELECT * FROM titulos WHERE id = ?";

    conexion.query(sql, [id], (error, resultados) => {

        if (error) {
            return res.status(500).json(error);
        }

        res.json(resultados[0]);

    });

};

// Crear libro
const crearLibro = (req, res) => {

    const {
        titulo,
        autor,
        categoria,
        anio,
        isbn
    } = req.body;

    const sql = `
    INSERT INTO titulos (isbn, titulo, autor, categoria, anio)
    VALUES (?, ?, ?, ?, ?)
    `;

    conexion.query(
        sql,
        [isbn || null, titulo, autor, categoria, anio],
        (error, resultado) => {

            if (error) {
                console.log("Error al crear libro:", error);
                return res.status(500).json(error);
            }

            res.json({
                mensaje: "Libro creado correctamente",
                idTitulo: resultado.insertId
            });

        }
    );

};

// Actualizar libro
const actualizarLibro = (req, res) => {

    const { id } = req.params;

    const {
        titulo,
        autor,
        categoria,
        anio,
        isbn
    } = req.body;

    const sql = `
    UPDATE titulos
    SET isbn = ?, titulo = ?, autor = ?, categoria = ?, anio = ?
    WHERE id = ?
    `;

    conexion.query(
        sql,
        [isbn || null, titulo, autor, categoria, anio, id],
        (error) => {

            if (error) {
                console.log("Error al actualizar libro:", error);
                return res.status(500).json(error);
            }

            res.json({
                mensaje: "Libro actualizado"
            });

        }
    );

};

// Eliminar libro
const eliminarLibro = (req, res) => {

    const { id } = req.params;

    const sqlVerificar = "SELECT COUNT(*) AS total FROM ejemplares WHERE id_titulo = ?";

    conexion.query(sqlVerificar, [id], (error, resultados) => {

        if (error) {
            console.log("Error al verificar ejemplares:", error);
            return res.status(500).json(error);
        }

        if (resultados[0].total > 0) {
            return res.status(400).json({
                mensaje: "No se puede eliminar: el libro tiene ejemplares registrados"
            });
        }

        const sqlEliminar = "DELETE FROM titulos WHERE id = ?";

        conexion.query(sqlEliminar, [id], (error2) => {

            if (error2) {
                console.log("Error al eliminar libro:", error2);
                return res.status(500).json(error2);
            }

            res.json({
                mensaje: "Libro eliminado"
            });

        });

    });

};

module.exports = {

    obtenerLibros,
    obtenerLibro,
    crearLibro,
    actualizarLibro,
    eliminarLibro

};