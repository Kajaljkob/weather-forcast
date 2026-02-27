const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    getWeather();
  }
});

async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return;

  try {
    // Get coordinates
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      alert("City not found");
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Get weather data
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m,surface_pressure`
    );

    const weatherData = await weatherRes.json();
    const weather = weatherData.current_weather;

    // ✅ SAFEST METHOD
    const humidity = weatherData.hourly.relative_humidity_2m[0];
    const pressure = weatherData.hourly.surface_pressure[0];

    // Update UI
    document.getElementById("location").innerText = `${name}, ${country}`;
    document.getElementById("temperature").innerText = `${weather.temperature}°C`;
    document.getElementById("description").innerText =
      getWeatherDescription(weather.weathercode);

    document.getElementById("wind").innerText = weather.windspeed + " km/h";
    document.getElementById("humidity").innerText = humidity + "%";
    document.getElementById("pressure").innerText = pressure + " mb";
    document.getElementById("code").innerText =
      getWeatherDescription(weather.weathercode);

    changeBackground(weather.temperature);

  } catch (err) {
    alert("Something went wrong");
    console.log(err);
  }
}

function getWeatherDescription(code) {
  const codes = {
    0: "Clear Sky ☀️",
    1: "Mainly Clear 🌤️",
    2: "Partly Cloudy ⛅",
    3: "Cloudy ☁️",
    45: "Fog 🌫️",
    61: "Rain 🌧️",
    71: "Snow ❄️",
    95: "Thunderstorm ⛈️"
  };

  return codes[code] || "Unknown Weather";
}

function changeBackground(temp) {
  const body = document.body;

  if (temp <= 10) {
    body.style.background = "linear-gradient(135deg, #1e3a8a, #0f172a)";
  } else if (temp <= 25) {
    body.style.background = "linear-gradient(135deg, #1e293b, #0f172a)";
  } else {
    body.style.background = "linear-gradient(135deg, #7c2d12, #1e293b)";
  }
}