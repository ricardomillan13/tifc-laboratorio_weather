// ===========================================
// 1. Configuración Inicial y Eventos
// ===========================================
document.addEventListener('DOMContentLoaded', () => {
    // Intentar obtener ubicación al cargar
    initGeolocation();

    // Configurar el botón (quitamos el onclick del HTML)
    const btn = document.getElementById('fetch-btn');
    if (btn) {
        btn.addEventListener('click', handleFetchClick);
    }
});

// ===========================================
// 2. Lógica de Geolocalización
// ===========================================
function initGeolocation() {
    const latInput = document.getElementById("latitude-input");
    const lonInput = document.getElementById("longitude-input");

    // Verificamos si el navegador soporta geolocalización
    if ("geolocation" in navigator) {
        // Pedimos la posición (esto mostrará el popup del navegador)
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Éxito: Llenamos los inputs
                latInput.value = position.coords.latitude.toFixed(4);
                lonInput.value = position.coords.longitude.toFixed(4);
            },
            (error) => {
                // Error o rechazo: Dejamos los valores por defecto
                console.warn("No se pudo obtener la ubicación:", error.message);
            }
        );
    }
}

// ===========================================
// 3. Mapeo de Código WMO a Clase CSS
// ===========================================
function getWeatherClass(wmoCode) {
    if (wmoCode === 0) return 'sunny';
    if (wmoCode >= 1 && wmoCode <= 3) return 'cloudy';
    if (wmoCode === 45 || wmoCode === 48) return 'fog';
    if ((wmoCode >= 51 && wmoCode <= 55) || (wmoCode >= 61 && wmoCode <= 65) || (wmoCode >= 80 && wmoCode <= 82)) return 'rainy';
    if ((wmoCode >= 71 && wmoCode <= 75) || (wmoCode >= 85 && wmoCode <= 86)) return 'snow';
    if (wmoCode === 95 || wmoCode === 96 || wmoCode === 99) return 'storm';
    return 'sunny';
}

// ===========================================
// 4. Mapeo de Código WMO a Icono de Bootstrap
// ===========================================
function getWeatherIcon(wmoCode) {
    switch (wmoCode) {
        case 0: return 'bi-sun-fill';
        case 1: case 2: return 'bi-cloud-sun-fill';
        case 3: return 'bi-cloud-fill';
        case 45: case 48: return 'bi-cloud-fog2-fill';
        case 51: case 53: case 55: return 'bi-cloud-drizzle-fill';
        case 61: case 63: case 65: case 80: case 81: case 82: return 'bi-cloud-rain-fill';
        case 71: case 73: case 75: case 85: case 86: return 'bi-cloud-snow-fill';
        case 95: case 96: case 99: return 'bi-cloud-lightning-rain-fill';
        default: return 'bi-question-circle-fill';
    }
}

// ===========================================
// 5. Lógica Principal (Fetch + UI)
// ===========================================
async function handleFetchClick() {
    const latInput = document.getElementById("latitude-input");
    const lonInput = document.getElementById("longitude-input");
    const btn = document.getElementById("fetch-btn");
    const weatherResultDiv = document.getElementById("weather-result");

    // --- VALIDACIÓN ---
    if (!latInput.value || !lonInput.value) {
        alert("Por favor, ingresa coordenadas válidas.");
        return;
    }

    // --- BLOQUEO DEL BOTÓN (Estado de Carga) ---
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Cargando...';

    try {
        // Fetch Data
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latInput.value}&longitude=${lonInput.value}&current_weather=true`);
        
        if (!response.ok) throw new Error("Error en la conexión o datos inválidos.");
        
        const data = await response.json();
        const current = data.current_weather;

        // Referencias DOM
        const tempDisplay = document.getElementById("temp-display");
        const windDisplay = document.getElementById("wind-display");
        const timeDisplay = document.getElementById("time-display");
        const iconDisplay = document.getElementById("weather-icon-display");
        const cityDisplay = document.getElementById("city-name-display");

        // Actualizar UI
        const weatherClass = getWeatherClass(current.weathercode);
        
        // Limpiar clases anteriores de forma segura
        const possibleClasses = ['sunny', 'cloudy', 'fog', 'rainy', 'snow', 'storm', 'd-none'];
        weatherResultDiv.classList.remove(...possibleClasses);
        weatherResultDiv.classList.add(weatherClass, 'd-block');

        // Actualizar datos
        iconDisplay.className = `bi ${getWeatherIcon(current.weathercode)} display-1`;
        tempDisplay.textContent = `${Math.round(current.temperature)}°C`;
        windDisplay.textContent = current.windspeed;
        
        const date = new Date(current.time);
        timeDisplay.textContent = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        

    } catch (error) {
        console.error("Error al obtener datos:", error);
        alert("Hubo un error al obtener el clima. Intenta de nuevo.");
        weatherResultDiv.classList.remove('d-block');
        weatherResultDiv.classList.add('d-none');
    } finally {
        // --- DESBLOQUEO DEL BOTÓN ---
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}