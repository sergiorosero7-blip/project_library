const isSesionActiva = () => localStorage.getItem("sesion") === "activa";

if (!isSesionActiva()) {
    window.location.href = "login.html";
}

function cerrarSesion() {
    localStorage.removeItem("sesion");
    window.location.href = "login.html";
}

function mostrarAlerta(mensaje) {
    const alerta = document.getElementById("mensajeAlerta");

    if (!alerta) {
        alert(mensaje);
        return;
    }

    alerta.innerText = mensaje;

    const modal = new bootstrap.Modal(document.getElementById("modalAlerta"));
    modal.show();
}

window.isSesionActiva = isSesionActiva;
window.cerrarSesion = cerrarSesion;
window.mostrarAlerta = mostrarAlerta;
