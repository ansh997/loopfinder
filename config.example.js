// Copy this file to config.js and fill in your actual API key
// Do NOT commit config.js to git

window.APP_CONFIG = {
  // Get your free API key from https://openrouteservice.org
  // 1. Sign up at openrouteservice.org
  // 2. Dashboard → Tokens → Create a token
  // 3. Paste the token here
  orsApiKey: "YOUR_ORS_API_KEY_HERE",

  defaultCenter: { lat: 40.7128, lng: -74.006 }, // NYC as fallback
  defaultZoom: 13,

  // Number of route variations to generate (seeds)
  seeds: [0, 1, 2],

  minDistanceKm: 1,
  maxDistanceKm: 50,
};
