let seconds = 10;
let interval = null;
let callNumber = null;
let currentCoords = "";

const beep = new Audio(
  "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
);

/* SOS Countdown */
document.querySelectorAll(".sos-btn").forEach(btn => {
  btn.onclick = () => {
    callNumber = btn.dataset.call;
    startCountdown();
  };
});

function startCountdown() {
  clearInterval(interval);
  seconds = 10;
  document.getElementById("timer").textContent = seconds;
  document.getElementById("countdownPanel").classList.remove("hidden");

  interval = setInterval(() => {
    beep.currentTime = 0;
    beep.play();
    if (navigator.vibrate) navigator.vibrate(200);

    seconds--;
    document.getElementById("timer").textContent = seconds;

    if (seconds <= 0) {
      clearInterval(interval);
      window.location.href = "tel:" + callNumber;
    }
  }, 1000);
}

function abort() {
  clearInterval(interval);
  document.getElementById("countdownPanel").classList.add("hidden");
}

function callDirect(num) {
  window.location.href = "tel:" + num;
}

/* GPS – schnell & genau */
if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(6);
      const lon = pos.coords.longitude.toFixed(6);
      const acc = Math.round(pos.coords.accuracy);

      currentCoords = `${lat}, ${lon}`;

      document.getElementById("coords").textContent =
        `Breite: ${lat} | Länge: ${lon}`;
      document.getElementById("accuracy").textContent =
        `Genauigkeit: ±${acc} m`;

      const link = document.getElementById("mapsLink");
      link.href = `https://maps.google.com/?q=${lat},${lon}`;
      link.classList.remove("hidden");
    },
    () => {},
    { enableHighAccuracy:true, maximumAge:0, timeout:10000 }
  );
}

/* Kompass */
function enableCompass() {
  if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission === "function"
  ) {
    DeviceOrientationEvent.requestPermission().then(p => {
      if (p === "granted") startCompass();
    });
  } else {
    startCompass();
  }
}

function startCompass() {
  window.addEventListener("deviceorientation", e => {
    if (e.alpha !== null) {
      const heading = Math.round(360 - e.alpha);
      document.getElementById("direction").textContent =
        `Richtung: ${heading}° (0° = Norden)`;
    }
  });
}

/* Helferfunktionen */
function setStatus(text) {
  document.getElementById("statusText").textContent = text;
}

function copyCoords() {
  if (!currentCoords) return;
  navigator.clipboard.writeText(currentCoords);
  alert("Koordinaten kopiert");
}

function shareLocation() {
  if (!navigator.share || !currentCoords) return;
  navigator.share({
    title: "Mein Standort",
    text: `Mein Standort: ${currentCoords}`,
    url: document.getElementById("mapsLink").href
  });
}

function showBattery() {
  if (!navigator.getBattery) return;
  navigator.getBattery().then(b =>
    alert(`Akkustand: ${Math.round(b.level * 100)} %`)
  );
}

function flashlight() {
  document.body.style.background = "white";
  document.body.style.color = "black";
  setTimeout(() => location.reload(), 15000);
}
