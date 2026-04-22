const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

document.addEventListener('DOMContentLoaded', loadHistory);

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) getWeather(city);
});

async function getWeather(city) {
    console.log("Fetching weather for:", city);
    weatherDisplay.innerHTML = "<p>Loading...</p>";

    try {

        const geoRes = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`
        );
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found");
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`
        );
        const weatherData = await weatherRes.json();

        const formattedData = {
            name: `${name}, ${country}`,
            main: {
                temp: weatherData.current.temperature_2m
            },
            weather: [
                { description: "Current Weather" }
            ],
            wind: {
                speed: weatherData.current.wind_speed_10m
            }
        };

        displayWeather(formattedData);
        saveToHistory(city);

    } catch (error) {
        console.error("Error:", error.message);
        weatherDisplay.innerHTML = `<p class="error">${error.message}</p>`;
    }
}
function displayWeather(data) {
    const { name, main, weather, wind } = data;

    weatherDisplay.innerHTML = `
        <h2>${name}</h2>
        <p style="font-size: 2rem; margin: 10px 0;">
            ${Math.round(main.temp)}°C
        </p>
        <p>${weather[0].description}</p>
        <p>💨 Wind: ${wind.speed} km/h</p>
    `;
}

function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];

    if (!history.includes(city)) {
        history.push(city);
        localStorage.setItem('weatherHistory', JSON.stringify(history));
        loadHistory();
    }
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('weatherHistory')) || [];

    historyList.innerHTML = history.map(city => 
        `<li onclick="getWeather('${city}')">${city}</li>`
    ).join('');
}

clearHistoryBtn.addEventListener('click', () => {
    localStorage.removeItem('weatherHistory');
    loadHistory();
});