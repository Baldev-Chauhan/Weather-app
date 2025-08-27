
    async function geocode(city) {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.results || data.results.length === 0) {
        throw new Error("No matching location found. Try a more specific name like 'Paris, FR'.");
      }
      return data.results[0];
    }

    async function getWeather() {
      const city = document.getElementById("city").value.trim();
      if (!city) {
        alert("Please enter a city name.");
        return;
      }
      try {
        const location = await geocode(city);
        await fetchWeather(location.latitude, location.longitude, location.name);
      } catch (err) {
        document.getElementById("result").innerHTML = `<p style='color:red;'>${err.message}</p>`;
        document.getElementById("forecast").innerHTML = "";
      }
    }

    async function getLocationWeather() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async pos => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          await fetchWeather(lat, lon, "Your Location");
        }, err => {
          alert("Unable to fetch location.");
        });
      } else {
        alert("Geolocation not supported.");
      }
    }

    async function fetchWeather(lat, lon, name) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(url);
      const data = await res.json();

      const current = data.current_weather;
      document.getElementById("result").innerHTML = `
        <h3>${name}</h3>
        <p>Temperature: ${current.temperature}°C</p>
        <p>Wind: ${current.windspeed} km/h</p>
      `;

      const forecastEl = document.getElementById("forecast");
      forecastEl.innerHTML = "";
      data.daily.time.forEach((day, i) => {
        const min = data.daily.temperature_2m_min[i];
        const max = data.daily.temperature_2m_max[i];
        forecastEl.innerHTML += `
          <div class="day">
            <strong>${day}</strong><br>
            🌡️ ${min}°C - ${max}°C
          </div>
        `;
      });
    }
  