/* ================= GLOBAL STATE ================= */
let map;
let normalRoute = null;
let emergencyRoute = null;
let alternativeRoutes = [];
let lastRoutePath = null;
let trafficLayers = [];

/* ================= LOCATIONS ================= */
const locations = {
  "ANNA NAGAR": { lat: 13.0850, lng: 80.2101 },
  "AVADI": { lat: 13.1143, lng: 80.1016 },
  "T NAGAR": { lat: 13.0418, lng: 80.2337 },
  "GUINDY": { lat: 13.0067, lng: 80.2206 },
  "MARINA BEACH": { lat: 13.0475, lng: 80.2824 },
  "CHENNAI CENTRAL": { lat: 13.0827, lng: 80.2707 }
};

/* ================= MAP INIT ================= */
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 13.0827, lng: 80.2707 },
    zoom: 12
  });

  drawCityTraffic();
}

/* =================================================
   FEATURE 1 – CITY TRAFFIC (ROAD-LIKE COLORED BANDS)
   ================================================= */
function drawCityTraffic() {
  clearTraffic();

  trafficLayers.push(drawTrafficRoad([
    { lat: 13.06, lng: 80.22 },
    { lat: 13.08, lng: 80.25 },
    { lat: 13.10, lng: 80.28 }
  ], "#d32f2f")); // Heavy

  trafficLayers.push(drawTrafficRoad([
    { lat: 13.02, lng: 80.21 },
    { lat: 13.05, lng: 80.24 },
    { lat: 13.07, lng: 80.26 }
  ], "#fbc02d")); // Moderate

  trafficLayers.push(drawTrafficRoad([
    { lat: 13.00, lng: 80.23 },
    { lat: 13.03, lng: 80.25 },
    { lat: 13.05, lng: 80.27 }
  ], "#388e3c")); // Low

  document.getElementById("last-update").innerText =
    "Updated: " + new Date().toLocaleTimeString();
}

function drawTrafficRoad(path, color) {
  return new google.maps.Polyline({
    path,
    map,
    strokeColor: color,
    strokeWeight: 10,
    strokeOpacity: 0.6
  });
}

function clearTraffic() {
  trafficLayers.forEach(t => t.setMap(null));
  trafficLayers = [];
}

/* ============================================
   FEATURE 2 – NORMAL ROUTE
   ============================================ */
function calculateRoute() {
  const s = document.getElementById("source").value.toUpperCase();
  const d = document.getElementById("destination").value.toUpperCase();

  if (!locations[s] || !locations[d]) {
    alert("Use predefined locations only (Anna Nagar, T Nagar, Avadi...)");
    return;
  }

  clearRoutes();

  const src = locations[s];
  const dst = locations[d];

  lastRoutePath = createRoadPath(src, dst, 0);

  normalRoute = drawRoute(lastRoutePath, "#1e88e5", 6, false);

  document.getElementById("distance-output").innerText =
    `Estimated Distance: ${calculateDistance(lastRoutePath).toFixed(2)} km`;
}

/* ============================================
   FEATURE 3 – EMERGENCY GREEN CORRIDOR
   ============================================ */
function enableEmergency() {
  if (!lastRoutePath) {
    alert("Calculate route first");
    return;
  }

  clearRoutes();

  // Emergency corridor (green)
  emergencyRoute = drawRoute(lastRoutePath, "#2e7d32", 7, false);

  // Public diverted routes (sky-blue)
  const alt1 = createRoadPath(lastRoutePath[0], lastRoutePath.at(-1), 0.02);
  const alt2 = createRoadPath(lastRoutePath[0], lastRoutePath.at(-1), -0.02);

  alternativeRoutes.push(drawRoute(alt1, "#64b5f6", 4, true));
  alternativeRoutes.push(drawRoute(alt2, "#64b5f6", 4, true));

  document.getElementById("distance-output").innerText =
    "🚑 Emergency Corridor Active | Public Traffic Diverted";
}

function disableEmergency() {
  clearRoutes();

  if (lastRoutePath) {
    normalRoute = drawRoute(lastRoutePath, "#1e88e5", 6, false);

    document.getElementById("distance-output").innerText =
      `Estimated Distance: ${calculateDistance(lastRoutePath).toFixed(2)} km`;
  }
}

/* ================= ROUTE HELPERS ================= */
function createRoadPath(src, dst, offset) {
  return [
    src,
    { lat: src.lat + 0.015, lng: src.lng + offset },
    { lat: (src.lat + dst.lat) / 2, lng: (src.lng + dst.lng) / 2 },
    { lat: dst.lat - 0.015, lng: dst.lng - offset },
    dst
  ];
}

function drawRoute(path, color, weight, dashed) {
  return new google.maps.Polyline({
    path,
    map,
    strokeColor: color,
    strokeWeight: weight,
    strokeOpacity: dashed ? 0.7 : 1,
    icons: dashed ? [{
      icon: { path: "M 0,-1 0,1", strokeOpacity: 1 },
      offset: "0",
      repeat: "10px"
    }] : null
  });
}

function clearRoutes() {
  if (normalRoute) normalRoute.setMap(null);
  if (emergencyRoute) emergencyRoute.setMap(null);
  alternativeRoutes.forEach(r => r.setMap(null));

  normalRoute = null;
  emergencyRoute = null;
  alternativeRoutes = [];
}

/* ================= DISTANCE ================= */
function calculateDistance(path) {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += haversine(path[i], path[i + 1]);
  }
  return total;
}

function haversine(a, b) {
  const R = 6371;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) *
    Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function rad(v) {
  return v * Math.PI / 180;
}
