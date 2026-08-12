const API_BASE_URL = "http://localhost:3001";

const API_CONFIG = {
    API_BASE_URL,
    API_LOGIN: `${API_BASE_URL}/api/login`,
    API_LIBROS: `${API_BASE_URL}/api/libros`,
    API_USUARIOS: `${API_BASE_URL}/api/usuarios`,
    API_PRESTAMOS: `${API_BASE_URL}/api/prestamos`,
    API_TITULOS: `${API_BASE_URL}/api/titulos`,
    API_EJEMPLARES: `${API_BASE_URL}/api/ejemplares`
};

function apiFetch(url, options = {}) {
    const finalOptions = {
        ...options,
        headers: {
            ...(options.headers || {})
        }
    };

    if (!finalOptions.headers["Content-Type"] && !(options.body instanceof FormData)) {
        finalOptions.headers["Content-Type"] = "application/json";
    }

    return fetch(url, finalOptions).then(async (response) => {
        const contentType = response.headers.get("content-type") || "";
        let payload = null;

        if (contentType.includes("application/json")) {
            payload = await response.json();
        } else {
            payload = await response.text();
        }

        if (!response.ok) {
            const message = payload?.mensaje || payload?.message || "Error en la solicitud";
            throw new Error(message);
        }

        return payload;
    });
}

window.API_CONFIG = API_CONFIG;
window.apiFetch = apiFetch;
