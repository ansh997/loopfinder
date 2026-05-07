const express = require('express');
const path = require('path');
const app = express();

// Serve static files
app.use(express.static(path.join(__dirname)));

// Inject API key into config
app.get('/config.js', (req, res) => {
  const apiKey = process.env.ORS_API_KEY || 'YOUR_ORS_API_KEY_HERE';
  const config = `
window.APP_CONFIG = {
  orsApiKey: "${apiKey}",
  defaultCenter: { lat: 40.7128, lng: -74.006 },
  defaultZoom: 13,
  seeds: [0, 1, 2],
  minDistanceKm: 1,
  maxDistanceKm: 50,
};
  `;
  res.setHeader('Content-Type', 'application/javascript');
  res.send(config);
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
