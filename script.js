const cityInput = document.querySelector("#cityInput");
const searchForm = document.querySelector("#searchForm");
const statusBadge = document.querySelector("#status");
const weatherContent = document.querySelector("#weatherContent");

const DEFAULT_CITY = "Kolkata";
const DEFAULT_API_KEY = "519f2ba9f7f69ff116be67375c8339a1";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[char];
  });
}

function setStatus(message, type = "default") {
  statusBadge.textContent = message;
  statusBadge.className = "status-badge";

  if (type === "success") {
    statusBadge.classList.add("success");
  }

  if (type === "error") {
    statusBadge.classList.add("error");
  }
}

function renderEmptyState(message) {
  weatherContent.className = "weather-content weather-content--empty";
  weatherContent.innerHTML = `
    <div class="placeholder-art" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </div>
    <h2>Weather preview</h2>
    <p>${escapeHtml(message)}</p>
  `;
}

function renderWeather(data) {
  const icon = data.weather?.[0]?.icon || "01d";
  const condition = escapeHtml(data.weather?.[0]?.description || "Unknown");
  const location = escapeHtml(`${data.name}, ${data.sys?.country || ""}`.replace(/,\s$/, ""));

  weatherContent.className = "weather-content";
  weatherContent.innerHTML = `
    <div class="weather-header">
      <div>
        <h2 class="weather-location">${location}</h2>
        <p class="weather-subtitle">Live weather data from OpenWeatherMap</p>
      </div>
      <img
        class="weather-icon"
        src="https://openweathermap.org/img/wn/${icon}@2x.png"
        alt="${condition}"
      >
    </div>

    <div class="weather-temperature">${Math.round(data.main.temp)}&deg;C</div>
    <div class="weather-condition">${condition}</div>

    <div class="detail-grid">
      <article class="detail-card">
        <span class="detail-label">Humidity</span>
        <span class="detail-value">${data.main.humidity}%</span>
      </article>
      <article class="detail-card">
        <span class="detail-label">Feels Like</span>
        <span class="detail-value">${Math.round(data.main.feels_like)}&deg;C</span>
      </article>
      <article class="detail-card">
        <span class="detail-label">Wind</span>
        <span class="detail-value">${data.wind.speed} m/s</span>
      </article>
    </div>
  `;
}

async function fetchWeather(city) {
  const apiKey = DEFAULT_API_KEY;

  setStatus("Fetching weather...", "default");

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch weather data.");
    }

    renderWeather(data);
    setStatus(`Updated for ${data.name}`, "success");
  } catch (error) {
    renderEmptyState(error.message);
    setStatus("Request failed", "error");
  }
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    setStatus("Enter a city name", "error");
    return;
  }

  await fetchWeather(city);
});

window.addEventListener("load", () => {
  cityInput.value = DEFAULT_CITY;
  fetchWeather(DEFAULT_CITY);
});
