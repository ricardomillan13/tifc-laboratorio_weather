// ===========================================
// 1. DOM REFERENCES
// ===========================================
const DOM = {
    lat: document.getElementById("latitude-input"),
    lon: document.getElementById("longitude-input"),
    btn: document.getElementById("fetch-btn"),
    result: document.getElementById("weather-result"),
    temp: document.getElementById("temp-display"),
    wind: document.getElementById("wind-display"),
    time: document.getElementById("time-display"),
    icon: document.getElementById("weather-icon-display")
};

const WEATHER_CLASSES = ['sunny', 'cloudy', 'fog', 'rainy', 'snow', 'storm'];

// ===========================================
// 2. INIT
// ===========================================
document.addEventListener('DOMContentLoaded', () => {
    initGeolocation();
    DOM.btn.addEventListener('click', fetchWeather);
});

// ===========================================
// 3. GEOLOCATION
// ===========================================
function initGeolocation() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
            DOM.lat.value = coords.latitude.toFixed(4);
            DOM.lon.value = coords.longitude.toFixed(4);
        },
        () => console.warn("Geolocalización no disponible")
    );
}

// ===========================================
// 4. WEATHER HELPERS
// ===========================================
function getWeatherClass(code) {
    if (code === 0) return 'sunny';
    if (code <= 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if ([51,53,55,61,63,65,80,81,82].includes(code)) return 'rainy';
    if ([71,73,75,85,86].includes(code)) return 'snow';
    if ([95,96,99].includes(code)) return 'storm';
    return 'sunny';
}

function getWeatherIcon(code) {
    const map = {
        sunny: 'bi-sun-fill',
        cloudy: 'bi-cloud-sun-fill',
        fog: 'bi-cloud-fog2-fill',
        rainy: 'bi-cloud-rain-fill',
        snow: 'bi-cloud-snow-fill',
        storm: 'bi-cloud-lightning-rain-fill'
    };
    return map[getWeatherClass(code)];
}

// ===========================================
// 5. VALIDATION
// ===========================================
function isValidCoords(lat, lon) {
    return (
        lat >= -90 && lat <= 90 &&
        lon >= -180 && lon <= 180
    );
}

// ===========================================
// 6. UI HELPERS
// ===========================================
function setLoading(state) {
    DOM.btn.disabled = state;
    DOM.btn.innerHTML = state
        ? '<span class="spinner-border spinner-border-sm me-2"></span>Loading...'
        : '<i class="bi bi-cloud-arrow-down-fill me-2"></i> Get Weather';
}

function showResult() {
    DOM.result.classList.remove('d-none');
    DOM.result.classList.add('d-block');
}

function hideResult() {
    DOM.result.classList.add('d-none');
}

function updateWeatherUI(data) {
    const weatherClass = getWeatherClass(data.weathercode);

    DOM.result.classList.remove(...WEATHER_CLASSES);
    DOM.result.classList.add(weatherClass);

    DOM.icon.className = `bi ${getWeatherIcon(data.weathercode)}`;
    DOM.temp.textContent = `${Math.round(data.temperature)}°C`;
    DOM.wind.textContent = data.windspeed;

    const date = new Date(data.time);
    DOM.time.textContent = date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    showResult();
}

// ===========================================
// 7. MAIN FETCH
// ===========================================
async function fetchWeather() {
    const lat = parseFloat(DOM.lat.value);
    const lon = parseFloat(DOM.lon.value);

    if (!isValidCoords(lat, lon)) {
        hideResult();
        alert("Coordenadas inválidas. Revisa los valores.");
        return;
    }

    setLoading(true);

    try {
        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
        );

        if (!res.ok) throw new Error("API Error");

        const { current_weather } = await res.json();
        updateWeatherUI(current_weather);

    } catch (err) {
        console.error(err);
        hideResult();
        alert("No se pudo obtener el clima 😥");
    } finally {
        setLoading(false);
    }
}