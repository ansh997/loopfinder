/**
 * Loop Path Finder - Main application logic
 * Handles map initialization, UI events, geocoding, and route display
 */

const state = {
  map: null,
  startLatLng: null,
  startMarker: null,
  routeLayers: [], // Leaflet polylines/layers for displayed routes
  currentRoutes: [], // Route objects from generateAllLoops
  activeRouteIndex: 0, // which route is currently highlighted
  isLoading: false,
  geocodingTimeout: null,
};

/**
 * Initialize the map with Leaflet and wire up event listeners
 */
function initMap() {
  // Create map centered on default location
  state.map = L.map("map").setView(
    [APP_CONFIG.defaultCenter.lat, APP_CONFIG.defaultCenter.lng],
    APP_CONFIG.defaultZoom
  );

  // Add OpenStreetMap tile layer
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(state.map);

  // Listen for map clicks to set start point
  state.map.on("click", handleMapClick);

  // Wire up all UI event listeners
  document
    .getElementById("location-input")
    .addEventListener("input", handleSearchInput);
  document
    .getElementById("location-input")
    .addEventListener("focus", () => {
      const results = document.getElementById("search-results");
      if (results.children.length > 0) {
        results.removeAttribute("hidden");
      }
    });

  document.addEventListener("click", handleClickOutside);

  document
    .getElementById("use-location-btn")
    .addEventListener("click", handleUseMyLocation);

  document
    .getElementById("distance-slider")
    .addEventListener("input", handleSliderChange);

  document
    .getElementById("find-route-btn")
    .addEventListener("click", handleFindRoute);

  document
    .getElementById("error-close")
    .addEventListener("click", hideError);

  // Wire up export buttons (only once, always use current active route)
  document
    .getElementById("google-maps-btn")
    .addEventListener("click", () => {
      const activeRoute = state.currentRoutes[state.activeRouteIndex];
      if (activeRoute) {
        openInGoogleMaps(activeRoute);
      }
    });

  document
    .getElementById("kml-btn")
    .addEventListener("click", () => {
      const activeRoute = state.currentRoutes[state.activeRouteIndex];
      if (activeRoute) {
        exportKML(activeRoute);
      }
    });

  document
    .getElementById("gpx-btn")
    .addEventListener("click", () => {
      const activeRoute = state.currentRoutes[state.activeRouteIndex];
      if (activeRoute) {
        exportGPX(activeRoute);
      }
    });
}

/**
 * Set the start point on the map and update related UI
 */
function setStartPoint(lat, lng, label) {
  state.startLatLng = L.latLng(lat, lng);

  // Remove previous marker
  if (state.startMarker) {
    state.map.removeLayer(state.startMarker);
  }

  // Add new marker with custom styling
  const markerIcon = L.divIcon({
    className: "start-marker",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  state.startMarker = L.marker([lat, lng], { icon: markerIcon })
    .addTo(state.map)
    .bindPopup(label || "Start point");

  // Update search input
  if (label) {
    document.getElementById("location-input").value = label;
  }

  // Pan map to marker
  state.map.panTo([lat, lng]);
}

/**
 * Handle map click - reverse geocode and set start point
 */
async function handleMapClick(e) {
  const lat = e.latlng.lat;
  const lng = e.latlng.lng;

  try {
    const label = await reverseGeocode(lat, lng);
    setStartPoint(lat, lng, label);
  } catch (err) {
    console.warn("Reverse geocoding failed:", err);
    setStartPoint(lat, lng, `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  }
}

/**
 * Reverse geocode coordinates to address using Nominatim
 */
async function reverseGeocode(lat, lng) {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", lat);
  url.searchParams.set("lon", lng);
  url.searchParams.set("format", "json");

  const response = await fetch(url, {
    headers: { "User-Agent": "LoopPathFinder/1.0" },
  });

  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.status}`);
  }

  const data = await response.json();
  return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

/**
 * Handle search input - forward geocode with Nominatim
 */
async function handleSearchInput(e) {
  const query = e.target.value.trim();

  // Clear timeout from previous input
  if (state.geocodingTimeout) {
    clearTimeout(state.geocodingTimeout);
  }

  if (query.length < 2) {
    document.getElementById("search-results").setAttribute("hidden", "");
    return;
  }

  // Debounce: wait 400ms before sending request (respect 1 req/sec limit)
  state.geocodingTimeout = setTimeout(async () => {
    try {
      const results = await geocodeAddress(query);
      displaySearchResults(results);
    } catch (err) {
      console.warn("Geocoding error:", err);
    }
  }, 400);
}

/**
 * Forward geocode address using Nominatim
 */
async function geocodeAddress(query) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "5");

  const response = await fetch(url, {
    headers: { "User-Agent": "LoopPathFinder/1.0" },
  });

  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.status}`);
  }

  return await response.json();
}

/**
 * Display search results as clickable dropdown
 */
function displaySearchResults(results) {
  const container = document.getElementById("search-results");
  container.innerHTML = "";

  if (results.length === 0) {
    const item = document.createElement("div");
    item.className = "search-result";
    item.textContent = "No results found";
    container.appendChild(item);
    container.removeAttribute("hidden");
    return;
  }

  results.forEach((result) => {
    const item = document.createElement("div");
    item.className = "search-result";
    item.textContent = result.display_name;
    item.addEventListener("click", () => {
      const lat = parseFloat(result.lat);
      const lng = parseFloat(result.lon);
      setStartPoint(lat, lng, result.display_name);
      container.setAttribute("hidden", "");
    });
    container.appendChild(item);
  });

  container.removeAttribute("hidden");
}

/**
 * Close search results when clicking outside
 */
function handleClickOutside(e) {
  if (
    !e.target.closest("#search-group") &&
    !e.target.closest("#search-results")
  ) {
    document.getElementById("search-results").setAttribute("hidden", "");
  }
}

/**
 * Handle "Use My Location" button
 */
function handleUseMyLocation() {
  if (!navigator.geolocation) {
    showError("Your browser does not support geolocation.");
    return;
  }

  setLoading(true, "Detecting your location...");

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setStartPoint(lat, lng, "My Location");
      state.map.setZoom(15);
      setLoading(false);
    },
    (err) => {
      setLoading(false);
      const messages = {
        1: "Location access was denied. Please allow location access or enter an address.",
        2: "Location could not be determined. Check your device's GPS.",
        3: "Location request timed out. Try again.",
      };
      showError(messages[err.code] || "Unknown geolocation error.");
    },
    { timeout: 10000, maximumAge: 60000 }
  );
}

/**
 * Handle distance slider change
 */
function handleSliderChange(e) {
  document.getElementById("distance-display").textContent = e.target.value;
}

/**
 * Handle "Find Route" button click
 */
async function handleFindRoute() {
  if (!state.startLatLng) {
    showError("Please set a starting point first.");
    return;
  }

  const targetKm = parseFloat(document.getElementById("distance-slider").value);

  if (targetKm < APP_CONFIG.minDistanceKm || targetKm > APP_CONFIG.maxDistanceKm) {
    showError(
      `Distance must be between ${APP_CONFIG.minDistanceKm} and ${APP_CONFIG.maxDistanceKm} km.`
    );
    return;
  }

  clearRoutes();
  setLoading(true, "Finding routes...");
  hideError();

  try {
    const routes = await generateAllLoops(
      state.startLatLng.lat,
      state.startLatLng.lng,
      targetKm,
      APP_CONFIG
    );

    state.currentRoutes = routes;
    state.activeRouteIndex = 0;

    displayRoutes(routes, targetKm);
  } catch (err) {
    showError(buildUserErrorMessage(err));
  } finally {
    setLoading(false);
  }
}

/**
 * Build user-friendly error messages from API errors
 */
function buildUserErrorMessage(error) {
  const msg = error.message || "";

  if (msg.includes("OpenRouteService API key not configured")) {
    return (
      "API key not configured. Edit config.js with your OpenRouteService key from openrouteservice.org"
    );
  }
  if (msg.includes("429")) {
    return "Too many requests. Please wait a moment and try again.";
  }
  if (msg.includes("401") || msg.includes("Unauthorized")) {
    return "Invalid API key. Check your config.js.";
  }
  if (msg.includes("No routes found") || msg.includes("ZERO_RESULTS")) {
    return "No walkable route found at this location. Try a different starting point or distance.";
  }
  if (msg.includes("network") || msg.includes("Network")) {
    return "Network error. Check your internet connection.";
  }
  if (msg.includes("Address not found")) {
    return msg;
  }

  return msg || "Failed to generate route. Please try again.";
}

/**
 * Display routes on the map as polylines
 */
function displayRoutes(routes, targetKm) {
  const colors = ["#1A73E8", "#EA4335", "#F9AB00"];

  routes.forEach((route, index) => {
    // Convert ORS [lng, lat] to Leaflet [lat, lng]
    const latlngs = convertORSCoordinates(route.coordinates);

    const polyline = L.polyline(latlngs, {
      color: colors[index] || "#999",
      weight: index === 0 ? 5 : 3,
      opacity: index === 0 ? 1.0 : 0.55,
    }).addTo(state.map);

    state.routeLayers.push(polyline);

    // Fit map to primary route
    if (index === 0) {
      state.map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }
  });

  showResults(routes[0], targetKm);
}

/**
 * Show results panel with route information
 */
function showResults(route, targetKm) {
  const actualKm = (route.distanceMeters / 1000).toFixed(2);
  const accuracyPercent = getAccuracyPercent(
    route.distanceMeters,
    targetKm * 1000
  ).toFixed(1);

  const mode = document.querySelector('input[name="mode"]:checked').value;
  const timeStr = estimateDuration(route.distanceMeters, mode);

  document.getElementById("result-distance").innerHTML =
    `<strong>Distance:</strong> ${actualKm} km`;
  document.getElementById("result-time").innerHTML =
    `<strong>Est. time:</strong> ${timeStr} (${mode})`;
  document.getElementById("result-accuracy").innerHTML =
    `<strong>Accuracy:</strong> ${accuracyPercent}% from ${targetKm} km target`;

  // Show alternate route buttons if there are multiple routes
  const altBtnsContainer = document.getElementById("alternate-btns");
  altBtnsContainer.innerHTML = "";

  if (state.currentRoutes.length > 1) {
    state.currentRoutes.forEach((route, index) => {
      const btn = document.createElement("button");
      btn.className = "alt-btn";
      if (index === state.activeRouteIndex) btn.classList.add("active");
      btn.textContent = `Route ${index + 1}`;
      btn.addEventListener("click", () => highlightRoute(index));
      altBtnsContainer.appendChild(btn);
    });
  }

  document.getElementById("results").removeAttribute("hidden");
}

/**
 * Highlight a specific route by index
 */
function highlightRoute(index) {
  state.activeRouteIndex = index;
  const route = state.currentRoutes[index];

  // Update polyline visibility/opacity
  state.routeLayers.forEach((layer, i) => {
    if (i === index) {
      layer.setStyle({ weight: 5, opacity: 1.0 });
    } else {
      layer.setStyle({ weight: 3, opacity: 0.55 });
    }
  });

  // Update button states
  document.querySelectorAll(".alt-btn").forEach((btn, i) => {
    if (i === index) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Update results panel
  const targetKm = parseFloat(
    document.getElementById("distance-slider").value
  );
  showResults(route, targetKm);
}

/**
 * Clear all routes from map
 */
function clearRoutes() {
  state.routeLayers.forEach((layer) => {
    state.map.removeLayer(layer);
  });
  state.routeLayers = [];
  state.currentRoutes = [];
  document.getElementById("results").setAttribute("hidden", "");
}

/**
 * Open route in Google Maps in a new window
 */
function openInGoogleMaps(route) {
  try {
    const url = createGoogleMapsURL(route.coordinates);
    window.open(url, "_blank");
  } catch (err) {
    showError(`Could not open in Google Maps: ${err.message}`);
  }
}

/**
 * Export route as KML file (for Google My Maps)
 */
function exportKML(route) {
  const placemarks = route.coordinates
    .map(
      ([lng, lat], index) =>
        `
    <Placemark>
      <Point>
        <coordinates>${lng.toFixed(6)},${lat.toFixed(6)},0</coordinates>
      </Point>
    </Placemark>`
    )
    .join("");

  const coordinateString = route.coordinates
    .map(([lng, lat]) => `${lng.toFixed(6)},${lat.toFixed(6)},0`)
    .join("\n    ");

  const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Loop Route</name>
    <description>Loop route generated by Loop Path Finder</description>
    <Style id="lineStyle">
      <LineStyle>
        <color>ff1A73E8</color>
        <width>4</width>
      </LineStyle>
    </Style>
    <Placemark>
      <name>Route Path</name>
      <styleUrl>#lineStyle</styleUrl>
      <LineString>
        <coordinates>
    ${coordinateString}
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;

  const blob = new Blob([kml], { type: "application/vnd.google-earth.kml+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "loop-route.kml";
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Export route as GPX file (for GPS watches)
 */
function exportGPX(route) {
  const trackpoints = route.coordinates
    .map(
      ([lng, lat]) =>
        `    <trkpt lat="${lat.toFixed(6)}" lon="${lng.toFixed(6)}"></trkpt>`
    )
    .join("\n");

  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="LoopPathFinder">
  <trk>
    <name>Loop Route</name>
    <trkseg>
${trackpoints}
    </trkseg>
  </trk>
</gpx>`;

  const blob = new Blob([gpx], { type: "application/gpx+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "loop-route.gpx";
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Show loading overlay
 */
function setLoading(isLoading, text = "Loading...") {
  state.isLoading = isLoading;
  const overlay = document.getElementById("loading-overlay");
  const textElement = document.getElementById("loading-text");

  if (isLoading) {
    textElement.textContent = text;
    overlay.removeAttribute("hidden");
  } else {
    overlay.setAttribute("hidden", "");
  }
}

/**
 * Show error message
 */
function showError(message) {
  const panel = document.getElementById("error-panel");
  document.getElementById("error-message").textContent = message;
  panel.removeAttribute("hidden");

  // Auto-hide after 8 seconds
  setTimeout(() => {
    panel.setAttribute("hidden", "");
  }, 8000);
}

/**
 * Hide error message
 */
function hideError() {
  document.getElementById("error-panel").setAttribute("hidden", "");
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", initMap);
