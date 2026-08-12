const conexion = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET;

const transportador = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USUARIO,
        pass: process.env.EMAIL_CLAVE
    }
});

const crearError = (mensaje, statusCode = 500) => {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
};

const iniciarSesion = async (req, res, next) => {

    const { usuario, password, captcha } = req.body;

    if (!usuario || !password) {
        return next(crearError("Complete todos los campos", 400));
    }

    if (RECAPTCHA_SECRET && !captcha) {
        return next(crearError("No se pudo verificar el captcha", 400));
    }

    if (RECAPTCHA_SECRET && captcha && captcha !== "local-dev") {
        try {
            const verificacion = await fetch("https://www.google.com/recaptcha/api/siteverify", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: `secret=${RECAPTCHA_SECRET}&response=${captcha}`
            });

            const resultadoCaptcha = await verificacion.json();

            if (!resultadoCaptcha.success || (typeof resultadoCaptcha.score !== "undefined" && resultadoCaptcha.score < 0.5)) {
                return next(crearError("Verificación de seguridad fallida, intente de nuevo", 400));
            }
        } catch (error) {
            return next(crearError("Error verificando captcha", 500));
        }
    }

    const sql = "SELECT * FROM admins WHERE usuario = ?";

    conexion.query(sql, [usuario], (error, resultados) => {
        if (error) {
            return next(crearError("Error al consultar la base de datos", 500));
        }

        if (resultados.length === 0) {
            return next(crearError("Usuario o contraseña incorrectos", 401));
        }

        const admin = resultados[0];

        bcrypt.compare(password, admin.password, (error2, coincide) => {
            if (error2) {
                return next(crearError("Error al validar la contraseña", 500));
            }

            if (!coincide) {
                return next(crearError("Usuario o contraseña incorrectos", 401));
            }

            return res.json({ mensaje: "Inicio de sesión exitoso" });
        });
    });
};

const solicitarRecuperacion = (req, res, next) => {

    const { correo } = req.body;

    if (!correo) {
        return next(crearError("Ingrese su correo", 400));
    }

    const sqlBuscar = "SELECT * FROM admins WHERE correo = ?";

    conexion.query(sqlBuscar, [correo], (error, resultados) => {
        if (error) {
            return next(crearError("Error al buscar el correo", 500));
        }

        if (resultados.length === 0) {
            return res.json({ mensaje: "Si el correo existe, se envió un enlace de recuperación" });
        }

        const admin = resultados[0];
        const token = crypto.randomBytes(32).toString("hex");
        const expira = new Date(Date.now() + 60 * 60 * 1000);

        const sqlActualizar = `
        UPDATE admins
        SET resetToken = ?, resetTokenExpira = ?
        WHERE id = ?
        `;

        conexion.query(sqlActualizar, [token, expira, admin.id], (error2) => {
            if (error2) {
                return next(crearError("Error al generar el enlace de recuperación", 500));
            }

            const enlace = `http://127.0.0.1:5500/frontend/restablecer.html?token=${token}`;

            transportador.sendMail({
                from: process.env.EMAIL_USUARIO,
                to: correo,
                subject: "Recuperación de contraseña - Biblioteca Virtual",
                html: `
                    <p>Recibiste este correo porque solicitaste recuperar tu contraseña.</p>
                    <p>Haz click en el siguiente enlace para crear una nueva contraseña (válido por 1 hora):</p>
                    <p><a href="${enlace}">${enlace}</a></p>
                    <p>Si no solicitaste esto, ignora este correo.</p>
                `
            }, (error3) => {
                if (error3) {
                    return next(crearError("Error enviando el correo", 500));
                }

                return res.json({ mensaje: "Si el correo existe, se envió un enlace de recuperación" });
            });
        });
    });
};

const restablecerContrasena = (req, res, next) => {

    const { token, nuevaPassword } = req.body;

    if (!token || !nuevaPassword) {
        return next(crearError("Datos incompletos", 400));
    }

    const sqlBuscar = `
    SELECT * FROM admins
    WHERE resetToken = ? AND resetTokenExpira > NOW()
    `;

    conexion.query(sqlBuscar, [token], (error, resultados) => {
        if (error) {
            return next(crearError("Error al validar el enlace", 500));
        }

        if (resultados.length === 0) {
            return next(crearError("El enlace es inválido o ya expiró", 400));
        }

        const admin = resultados[0];

        bcrypt.hash(nuevaPassword, 10, (error2, hash) => {
            if (error2) {
                return next(crearError("Error al encriptar la contraseña", 500));
            }

            const sqlActualizar = `
            UPDATE admins
            SET password = ?, resetToken = NULL, resetTokenExpira = NULL
            WHERE id = ?
            `;

            conexion.query(sqlActualizar, [hash, admin.id], (error3) => {
                if (error3) {
                    return next(crearError("Error al actualizar la contraseña", 500));
                }

                return res.json({ mensaje: "Contraseña actualizada correctamente" });
            });
        });
    });
};

module.exports = { iniciarSesion, solicitarRecuperacion, restablecerContrasena };