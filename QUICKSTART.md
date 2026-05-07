# Quick Start Guide

## Get the App Running (5 minutes)

### Step 1: Get Your Free API Key (2 minutes)

1. Go to https://openrouteservice.org in your browser
2. Click **Sign Up** (free, no credit card needed)
3. Log in → **Dashboard** → **Tokens** → **Create a Token**
4. Copy the token

### Step 2: Configure the App (1 minute)

1. Open `config.js` in a text editor
2. Find the line: `orsApiKey: "YOUR_ORS_API_KEY_HERE",`
3. Replace `"YOUR_ORS_API_KEY_HERE"` with your token from step 1
4. Save the file

### Step 3: Start the Server (2 minutes)

From the pathfinder directory:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Basic Usage

1. **Pick a starting point** — search for an address, click the map, or use your location
2. **Set distance** — drag the slider (1–50 km)
3. **Choose activity** — Walking or Running (affects time estimate)
4. **Find routes** — click the button
5. **Export** — download as GPX for your GPS watch

## What You're Using

- **Leaflet.js** for the map (free, open-source)
- **OpenStreetMap** tiles for the map data (free)
- **OpenRouteService** for route generation (free tier: 2,000 requests/day)
- **Nominatim** for address search (free)

All free. No credit card. No ads.

## Next Steps

- Read `README.md` for more details
- Check `.claude/plans/i-want-to-build-delegated-cocke.md` for technical architecture
- Try different locations to see how route quality varies by area

## Troubleshooting

**"API key not configured"**  
→ Check that you edited `config.js` and the API key was pasted correctly.

**"No walkable route found"**  
→ OpenRouteService couldn't find pedestrian paths at that location. Try a different starting point.

**App is blank / map not loading**  
→ Check browser console (`F12` → Console tab) for errors. Verify you used `python3 -m http.server` and not just opening the file with `file://`.

**Questions?**  
→ See the full `README.md` file.
