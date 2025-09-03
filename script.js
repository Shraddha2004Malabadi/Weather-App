const cityInput = document.querySelector(".city-input");
const searchButton = document.querySelector(".search_btn");
const weatherCardsDiv = document.querySelector(".weather-cards");
const currentWeatherDiv = document.querySelector(".current-weather");

const API_KEY = "ef3d9db9e9169fa6cb647876150f3b50";

const createWeatherCard = (weatherItem) => {
  return `
    <li class="card">
      <h3>${new Date(weatherItem.dt_txt).toLocaleDateString()}</h3>
      <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@2x.png" alt="Weather Icon" />
      <h4>Temp: ${(weatherItem.main.temp - 273.15).toFixed(2)} &deg;C</h4>
      <h4>Wind: ${weatherItem.wind.speed} M/S</h4>
      <h4>Humidity: ${weatherItem.main.humidity}%</h4>
    </li>`;
};

const createCurrentWeather = (cityName, weather) => {
  return `
    <div class="details">
      <h2>${cityName} (${new Date(weather.dt_txt).toLocaleDateString()})</h2>
      <h4>Temperature: ${(weather.main.temp - 273.15).toFixed(2)} &deg;C</h4>
      <h4>Wind: ${weather.wind.speed} M/S</h4>
      <h4>Humidity: ${weather.main.humidity}%</h4>
    </div>
    <div class="icon">
      <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png" alt="Weather Icon" />
      <h4>${weather.weather[0].description}</h4>
    </div>`;
};

const getWeatherDetails = (cityName, lat, lon) => {
  const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

  fetch(WEATHER_API_URL)
    .then(res => res.json())
    .then(data => {
      const uniqueDays = [];
      const fiveDayForecast = data.list.filter(forecast => {
        const date = new Date(forecast.dt_txt).getDate();
        if (!uniqueDays.includes(date)) {
          uniqueDays.push(date);
          return true;
        }
        return false;
      });

      cityInput.value = "";
      weatherCardsDiv.innerHTML = "";
      currentWeatherDiv.innerHTML = "";

      // First item is "current"
      currentWeatherDiv.innerHTML = createCurrentWeather(cityName, fiveDayForecast[0]);

      // Remaining 4 items for forecast
      fiveDayForecast.slice(1).forEach(item => {
        weatherCardsDiv.insertAdjacentHTML("beforeend", createWeatherCard(item));
      });
    })
    .catch(() => {
      alert("Error fetching weather data.");
    });
};

const getCityCoordinates = () => {
  const cityName = cityInput.value.trim();
  if (!cityName) return;

  const GEOCODING_API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;

  fetch(GEOCODING_API_URL)
    .then(res => res.json())
    .then(data => {
      if (!data.length) return alert(`No coordinates found for "${cityName}"`);
      const { name, lat, lon } = data[0];
      getWeatherDetails(name, lat, lon);
    })
    .catch(() => {
      alert("Error fetching coordinates.");
    });
};

searchButton.addEventListener("click", getCityCoordinates);
// Auto-load Mumbai weather on page load
window.addEventListener("DOMContentLoaded", () => {
  cityInput.value = "Mumbai";
  getCityCoordinates();
});
