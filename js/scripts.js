const apiKey = "27e3b59f42f2713c99cddbd3e51cee04";

// Elementos do HTML
const cityInput = document.querySelector("#city-Input");
const searchBtn = document.querySelector("#search");

const cityElement = document.querySelector("#city");
const tempElement = document.querySelector("#temperature span");
const descElement = document.querySelector("#description");
const weatherIconElement = document.querySelector("#weather-icon");
const countryElement = document.querySelector("#country");
const humidityElement = document.querySelector("#humidity span");
const windElement = document.querySelector("#wind span");
const weatherContainer = document.querySelector("#weather-data");
const weatherInfo = document.querySelector(".weather-info");
const buttonMap = document.querySelector(".button-map");
const mapElement = document.querySelector("#map");

let map;
let currentLat, currentLon, currentCityName;

// --- FUNÇÕES DE INTERFACE ---

function showWarning(msg) {
    if (msg === '') {
        cityInput.placeholder = "Digite o nome da cidade";
    } else {
        cityInput.value = ''; 
        cityInput.placeholder = msg;
    }
}

function clearInfo() {
    showWarning('');
    weatherContainer.classList.add("hide");
    mapElement.classList.add("hide"); 
    weatherInfo.classList.remove("hide");
    buttonMap.innerText = "Ver Mapa"; 
}

function showInfo(data) {
    showWarning('');

    // Injeta os dados do clima
    cityElement.innerText = data.name;
    countryElement.setAttribute("src", `https://flagsapi.com/${data.sys.country}/flat/64.png`);
    tempElement.innerText = parseInt(data.main.temp);
    descElement.innerText = data.weather[0].description;
    weatherIconElement.setAttribute("src", `https://openweathermap.org/img/wn/${data.weather[0].icon}.png`);
    humidityElement.innerText = `${data.main.humidity}%`;
    windElement.innerText = `${data.wind.speed} Km/h`;

    // Salva as coordenadas para o mapa
    currentLat = data.coord.lat;
    currentLon = data.coord.lon;
    currentCityName = data.name;

    weatherContainer.classList.remove("hide");
}

function renderMap(lat, lon, cityName) {
    if (map) {
        map.remove();
    }

    map = L.map('map').setView([lat, lon], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    L.marker([lat, lon]).addTo(map)
        .bindPopup(`<b>${cityName}</b>`)
        .openPopup();
}

// --- FLUXO DA REQUISIÇÃO ---

async function searchWeather(city) {
    clearInfo();
    showWarning('Carregando...');

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}&lang=pt_br`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('Cidade não encontrada.');
        
        const data = await response.json();
        showInfo(data);

    } catch (error) {
        clearInfo();
        showWarning(error.message);
    }
}

// --- EVENTOS ---

searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const city = cityInput.value;
    if (city) {
        searchWeather(city);
    }
});

cityInput.addEventListener("keyup", (e) => {
    if (e.code == "Enter") {
        const city = e.target.value;
        if (city) {
            searchWeather(city);
        }
    }
});


buttonMap.addEventListener("click", () => {
    if (mapElement.classList.contains("hide")) {
        weatherInfo.classList.add("hide");    
        mapElement.classList.remove("hide");
        buttonMap.innerText = "Fechar Mapa";  // 
        
        renderMap(currentLat, currentLon, currentCityName);
        
        setTimeout(() => { map.invalidateSize(); }, 100);
    } else {
        mapElement.classList.add("hide");     
        weatherInfo.classList.remove("hide");  
        buttonMap.innerText = "Ver Mapa";   
    }
});