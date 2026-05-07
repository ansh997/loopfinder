const fs = require('fs');
const path = require('path');

const apiKey = process.env.ORS_API_KEY || 'YOUR_ORS_API_KEY_HERE';

const config = `// API configuration - generated at build time
window.APP_CONFIG = {
  orsApiKey: "${apiKey}",
  defaultCenter: { lat: 40.7128, lng: -74.006 },
  defaultZoom: 13,
  seeds: [0, 1, 2],
  minDistanceKm: 1,
  maxDistanceKm: 50,
};
`;

fs.writeFileSync(path.join(__dirname, 'config.js'), config);
console.log('✓ config.js generated with API key');
