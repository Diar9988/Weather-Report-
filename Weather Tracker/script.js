const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const randomBtn = document.getElementById('randomBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const errorMsg = document.getElementById('errorMsg');
const suggestions = document.getElementById('suggestions');

const cityName = document.getElementById('cityName');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const weatherDesc = document.getElementById('weatherDesc');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const forecastContainer = document.getElementById('forecastContainer');

const API_KEY = '4d8fb5b93d4af21d66a2948710284366';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
        suggestions.classList.add('hidden');
    }
});

randomBtn.addEventListener('click', () => {
    const cities = [
        'Tokyo', 'London', 'New York', 'Paris', 'Sydney', 'Berlin', 'Moscow', 'Dubai',
        'Singapore', 'Toronto', 'Mumbai', 'Tokyo', 'Cairo', 'Rio de Janeiro', 'Seoul',
        'Mexico City', 'Lagos', 'Bangkok', 'Amsterdam', 'Stockholm', 'Vienna', 'Zurich'
    ];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    cityInput.value = randomCity;
    getWeather(randomCity);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
            suggestions.classList.add('hidden');
        }
    }
});

cityInput.addEventListener('input', async () => {
    const query = cityInput.value.trim();
    if (query.length < 2) {
        suggestions.classList.add('hidden');
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/find?q=${query}&appid=${API_KEY}&units=metric`);
        const data = await response.json();

        if (data.list && data.list.length > 0) {
            suggestions.innerHTML = '';
            data.list.slice(0, 5).forEach(city => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.textContent = `${city.name}, ${city.sys.country}`;
                div.addEventListener('click', () => {
                    cityInput.value = `${city.name}, ${city.sys.country}`;
                    suggestions.classList.add('hidden');
                    getWeather(city.name);
                });
                suggestions.appendChild(div);
            });
            suggestions.classList.remove('hidden');
        } else {
            suggestions.classList.add('hidden');
        }
    } catch (error) {
        suggestions.classList.add('hidden');
    }
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.input-wrapper')) {
        suggestions.classList.add('hidden');
    }
});

async function getWeather(city) {
    try {
        errorMsg.classList.add('hidden');
        weatherDisplay.classList.add('hidden');

        const weatherResponse = await fetch(`${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`);
        if (!weatherResponse.ok) throw new Error('City not found');

        const weatherData = await weatherResponse.json();

        const forecastResponse = await fetch(`${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`);
        const forecastData = await forecastResponse.json();

        displayWeather(weatherData);
        displayForecast(forecastData);

        weatherDisplay.classList.remove('hidden');
    } catch (error) {
        errorMsg.textContent = 'City not found. Please try again.';
        errorMsg.classList.remove('hidden');
    }
}

function displayWeather(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    temperature.textContent = Math.round(data.main.temp);
    weatherDesc.textContent = data.weather[0].description;
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

function displayForecast(data) {
    forecastContainer.innerHTML = '';

    const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });

        const item = document.createElement('div');
        item.className = 'forecast-item';
        item.innerHTML = `
            <div class="day">${day}</div>
            <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png" alt="weather icon" />
            <div class="forecast-temp">${Math.round(forecast.main.temp)}°C</div>
        `;
        forecastContainer.appendChild(item);
    });
}
