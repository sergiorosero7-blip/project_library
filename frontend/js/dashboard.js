if (!window.isSesionActiva || !window.isSesionActiva()) {
    window.location.href = "login.html";
}

const { API_LIBROS, API_USUARIOS, API_PRESTAMOS } = window.API_CONFIG || {};

cargarEstadisticas();

function cargarEstadisticas() {
    const totalLibros = document.getElementById("totalLibros");
    const totalUsuarios = document.getElementById("totalUsuarios");
    const totalPrestamos = document.getElementById("totalPrestamos");

    if (!API_LIBROS || !API_USUARIOS || !API_PRESTAMOS) {
        console.error("Configuración de API no disponible");
        return;
    }

    Promise.all([
        apiFetch(API_LIBROS).catch(() => []),
        apiFetch(API_USUARIOS).catch(() => []),
        apiFetch(API_PRESTAMOS).catch(() => [])
    ])
        .then(([libros, usuarios, prestamos]) => {
            totalLibros.textContent = Array.isArray(libros) ? libros.length : 0;
            totalUsuarios.textContent = Array.isArray(usuarios) ? usuarios.length : 0;
            totalPrestamos.textContent = Array.isArray(prestamos) ? prestamos.length : 0;
        })
        .catch(() => {
            totalLibros.textContent = "0";
            totalUsuarios.textContent = "0";
            totalPrestamos.textContent = "0";
        });
}