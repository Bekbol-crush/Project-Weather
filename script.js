// Находим элементы страницы
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("searchButton");
const message = document.getElementById("message");

// Функция для получения погоды
async function getWeather() {
  const city = cityInput.value.trim();

  if (city === "") {
    message.textContent = "Введите название города.";
    return;
  }

  searchButton.disabled = true;
  message.textContent = "Загружаем погоду...";

  try {
    // Ищем координаты города
    const cityUrl = "https://geocoding-api.open-meteo.com/v1/search?name="
      + encodeURIComponent(city) + "&count=1&language=ru&format=json";

    const cityResponse = await fetch(cityUrl);
    const cityData = await cityResponse.json();

    if (!cityData.results || cityData.results.length === 0) {
      throw new Error("Город не найден.");
    }

    const place = cityData.results[0];

    // Получаем погоду по координатам
    const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude="
      + place.latitude
      + "&longitude=" + place.longitude
      + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto";

    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    // Показываем погоду на странице
    document.getElementById("cityName").textContent = place.name;
    document.getElementById("temperature").textContent =
      Math.round(current.temperature_2m) + "°C";
    document.getElementById("feels").textContent =
      Math.round(current.apparent_temperature) + "°C";
    document.getElementById("humidity").textContent =
      current.relative_humidity_2m + "%";
    document.getElementById("wind").textContent =
      current.wind_speed_10m + " км/ч";

    // Показываем описание погоды
    let description = "Переменная погода";
    let icon = "🌤️";

    if (current.weather_code === 0) {
      description = "Ясно";
      icon = "☀️";
    } else if (current.weather_code <= 3) {
      description = "Облачно";
      icon = "⛅";
    } else if (current.weather_code === 45 || current.weather_code === 48) {
      description = "Туман";
      icon = "🌫️";
    } else if (current.weather_code >= 51 && current.weather_code <= 67) {
      description = "Дождь";
      icon = "🌧️";
    } else if (current.weather_code >= 71 && current.weather_code <= 86) {
      description = "Снег";
      icon = "❄️";
    } else if (current.weather_code >= 95) {
      description = "Гроза";
      icon = "⛈️";
    }

    document.getElementById("description").textContent = description;
    document.getElementById("icon").textContent = icon;

    message.textContent = "Погода обновлена.";
  } catch (error) {
    message.textContent = error.message || "Не удалось получить погоду.";
  }

  searchButton.disabled = false;
}

// Запуск поиска по нажатию на кнопку
searchButton.addEventListener("click", getWeather);

// Запуск поиска при нажатии Enter
cityInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    getWeather();
  }
});

// При открытии сайта показываем погоду в Бишкеке
getWeather();
