const API_BASE = "http://127.0.0.1:8000";

const deviceInput = document.getElementById("deviceId");
const statusEl = document.getElementById("status");
const outputEl = document.getElementById("output");

async function loadLocations() {
  try {
    const res = await fetch(`${API_BASE}/api/locations`);
    if (!res.ok) {
      statusEl.textContent = `Ошибка загрузки списка: HTTP ${res.status}`;
      return;
    }
    const data = await res.json();
    outputEl.textContent = JSON.stringify(data, null, 2);
  } catch (e) {
    statusEl.textContent = `Ошибка сети при загрузке: ${e.message}`;
    console.error(e);
  }
}

async function sendCurrentLocation() {
  if (!("geolocation" in navigator)) {
    statusEl.textContent = "Геолокация не поддерживается браузером";
    return;
  }

  statusEl.textContent = "Запрашиваю координаты...";
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const payload = {
          device_id: deviceInput.value.trim() || "unknown-device",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          recorded_at: new Date().toISOString(),
        };

        const res = await fetch(`${API_BASE}/api/locations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const errText = await res.text();
          statusEl.textContent = `Ошибка отправки: HTTP ${res.status} - ${errText}`;
          return;
        }

        statusEl.textContent = `Точка сохранена (${payload.latitude.toFixed(5)}, ${payload.longitude.toFixed(5)})`;
        await loadLocations();
      } catch (e) {
        statusEl.textContent = `Ошибка сети при отправке: ${e.message}`;
        console.error(e);
      }
    },
    (err) => {
      statusEl.textContent = `Ошибка геолокации (${err.code}): ${err.message}`;
      console.error(err);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

document.getElementById("sendBtn").addEventListener("click", sendCurrentLocation);
document.getElementById("refreshBtn").addEventListener("click", loadLocations);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

loadLocations();