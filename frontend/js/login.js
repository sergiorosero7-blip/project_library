const { API_LOGIN } = window.API_CONFIG || {};

function iniciarSesion() {
    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value.trim();
    const mensaje = document.getElementById("mensaje");

    if (!usuario || !password) {
        mensaje.innerHTML = "Complete todos los campos";
        return;
    }

    if (!API_LOGIN) {
        mensaje.innerHTML = "No se pudo configurar la API";
        return;
    }

    const enviarLogin = (captcha = "local-dev") => {
        apiFetch(API_LOGIN, {
            method: "POST",
            body: JSON.stringify({ usuario, password, captcha })
        })
            .then(() => {
                localStorage.setItem("sesion", "activa");
                window.location.href = "index.html";
            })
            .catch(error => {
                mensaje.innerHTML = error.message || "Usuario o contraseña incorrectos";
            });
    };

    if (typeof grecaptcha === "undefined") {
        enviarLogin();
        return;
    }

    grecaptcha.ready(() => {
        grecaptcha.execute("6LeeFkgtAAAAAKVwtO3GWvqHXySPQf4WbxoXlgiL", { action: "login" })
            .then(captcha => enviarLogin(captcha))
            .catch(() => enviarLogin());
    });
}