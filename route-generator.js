/**
 * Route Generation using OpenRouteService round-trip API
 * Handles all ORS API calls and response parsing
 */

// Call ORS round-trip API to generate a single loop route
async function callORSRoundTrip(lat, lng, targetMeters, seed, apiKey) {
  if (!apiKey || apiKey === "YOUR_ORS_API_KEY_HERE") {
    throw new Error(
      "OpenRouteService API key not configured. Edit config.js with your ORS key from openrouteservice.org"
    );
  }

  const requestBody = {
    coordinates: [[lng, lat]], // ORS uses [longitude, latitude] order!
    options: {
      round_trip: {
        length: targetMeters,
        points: 3, // number of intermediate waypoints
        seed: seed,
      },
    },
  };

  const response = await fetch(
    "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
    {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    }
  );

  if (!response.ok) {
    let errorMsg = `ORS API error: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error?.message) {
        errorMsg = errorData.error.message;
      }
    } catch (e) {
      // ignore parse error, use default message
    }
    throw new Error(errorMsg);
  }

  const geojson = await response.json();

  if (!geojson.features || !geojson.features[0]) {
    throw new Error("No routes found in API response");
  }

  const feature = geojson.features[0];
  const summary = feature.properties?.summary;

  if (!summary) {
    throw new Error("Invalid API response format");
  }

  return {
    geojson,
    distanceMeters: summary.distance,
    durationSeconds: summary.duration,
    coordinates: feature.geometry.coordinates, // array of [lng, lat] pairs
  };
}

// Generate multiple loop routes in parallel using different seeds
async function generateAllLoops(lat, lng, targetDistanceKm, config) {
  const targetMeters = targetDistanceKm * 1000;

  const requests = config.seeds.map((seed) =>
    callORSRoundTrip(lat, lng, targetMeters, seed, config.orsApiKey).catch(
      (err) => {
        console.warn(`Route generation failed for seed ${seed}:`, err.message);
        return null;
      }
    )
  );

  const results = await Promise.all(requests);
  const successful = results.filter((r) => r !== null);

  if (successful.length === 0) {
    throw new Error("Could not generate any routes. Check your location and distance.");
  }

  // Sort by closeness to target distance
  successful.sort(
    (a, b) =>
      Math.abs(a.distanceMeters - targetMeters) -
      Math.abs(b.distanceMeters - targetMeters)
  );

  return successful;
}

// Utility: convert ORS [lng, lat] to Leaflet [lat, lng]
function convertORSCoordinates(coordinates) {
  return coordinates.map(([lng, lat]) => [lat, lng]);
}

// Calculate accuracy percentage
function getAccuracyPercent(actualMeters, targetMeters) {
  return Math.abs((actualMeters - targetMeters) / targetMeters) * 100;
}

// Estimate activity duration
function estimateDuration(distanceMeters, mode) {
  // 5 km/h for walking, 10 km/h for running
  const speedKmh = mode === "running" ? 10 : 5;
  const durationMinutes = Math.round((distanceMeters / 1000 / speedKmh) * 60);
  if (durationMinutes < 60) {
    return `${durationMinutes} min`;
  }
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  return `${hours}h ${mins}m`;
}

// Sample waypoints from coordinates at regular intervals for Google Maps
function sampleWaypoints(coordinates, maxWaypoints = 25) {
  // Google Maps directions API has a max of 25 waypoints
  if (coordinates.length <= maxWaypoints) {
    return coordinates;
  }

  const step = Math.floor(coordinates.length / maxWaypoints);
  const sampled = [];
  for (let i = 0; i < coordinates.length; i += step) {
    sampled.push(coordinates[i]);
  }
  // Always include the last point
  if (sampled[sampled.length - 1] !== coordinates[coordinates.length - 1]) {
    sampled.push(coordinates[coordinates.length - 1]);
  }
  return sampled;
}

// Create Google Maps URL with waypoints
function createGoogleMapsURL(coordinates) {
  const sampled = sampleWaypoints(coordinates, 25);

  if (sampled.length < 2) {
    throw new Error("Route must have at least 2 points");
  }

  // Format: origin | waypoint1 | waypoint2 | ... | destination
  // Convert from [lng, lat] to lat,lng for Google Maps
  const params = sampled.map(([lng, lat]) => `${lat.toFixed(6)},${lng.toFixed(6)}`);

  // Build directions URL
  const origin = params[0];
  const destination = params[params.length - 1];
  const waypoints = params.slice(1, -1).join("|");

  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;

  if (waypoints) {
    url += `&waypoints=${waypoints}`;
  }

  return url;
}
