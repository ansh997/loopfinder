# Loop Path Finder

A free, open-source web app to find circular walking and running routes. Give it a starting point and a target distance (e.g., 10 km), and it generates loop routes that begin and end at the same location.

## Features

- **No credit card required** — uses free APIs: OpenRouteService, Nominatim (OpenStreetMap), and Leaflet.js
- **Multiple route options** — generates 3 different loop shapes from the same origin
- **Easy location input** — search by address, click the map, or use your current location
- **GPX export** — download routes for use on GPS watches and running apps
- **Mobile responsive** — works on desktop and phones
- **No build step** — just open `index.html` in a browser

## Setup

### 1. Get an OpenRouteService API Key (Free)

1. Go to https://openrouteservice.org
2. Click **Sign Up** and create a free account (no credit card required)
3. Log in and go to **Dashboard** → **Tokens**
4. Click **Create a Token** and copy it

### 2. Configure the App

1. Open `config.js` in this directory
2. Replace `"YOUR_ORS_API_KEY_HERE"` with the token you just copied
3. Save the file

### 3. Run the App

**Option A: Using Python (no installation needed)**
```bash
cd pathfinder
python3 -m http.server 8000
```
Then open http://localhost:8000 in your browser.

**Option B: Using Node.js**
```bash
cd pathfinder
npx http-server
```

**Option C: Direct file (for quick testing)**
- Just open `index.html` in your web browser
- Note: some features (search suggestions, geolocation) may not work with the `file://` protocol due to browser security. Use a local server instead.

## Usage

1. **Set a starting point** by one of these methods:
   - Type an address in the search box (press Enter or wait for autocomplete)
   - Click anywhere on the map
   - Click the "📍 Use My Location" button

2. **Choose a distance** using the slider (1–50 km)

3. **Pick an activity type** (Walking or Running — affects time estimate)

4. **Click "Find Route"** — the app generates 3 different loop routes

5. **View routes** on the map:
   - Click "Route 2" or "Route 3" buttons to highlight alternate routes

6. **Export or share** your route:
   - **Open in Google Maps** — view the route with turn-by-turn navigation
   - **Export as KML** — import into Google My Maps for custom map creation and sharing
   - **Export as GPX** — use with Garmin, Strava, Apple Watch, or other GPS apps

## Limitations

- **Route quality varies by location** — dense urban grids produce good loops; sparse rural areas may have less ideal shapes
- **2,000 requests/day free tier** — at 3 routes per search, this supports ~666 route generations per day (plenty for personal use)
- **OpenStreetMap data completeness** — route quality depends on how complete pedestrian path data is in your area
- **No preferences for terrain** — all routes use walking paths (roads, trails, parks) from OpenStreetMap without preference for scenic routes or specific surfaces

## Architecture

- **index.html** — DOM structure and script loading
- **style.css** — responsive layout with sidebar + map
- **app.js** — map initialization, UI events, geocoding, route display
- **route-generator.js** — OpenRouteService API calls and response parsing
- **config.js** — API key and settings (add to `.gitignore` if committing to git)

## Free APIs Used

| Service | Cost | Limit |
|---|---|---|
| **Leaflet.js** | Free (MIT) | Unlimited |
| **OpenStreetMap tiles** | Free | Fair use (respect caching) |
| **OpenRouteService** | Free | 2,000 requests/day |
| **Nominatim (geocoding)** | Free | 1 request/second |

## Troubleshooting

### "API key not configured"
- Edit `config.js` and paste your OpenRouteService token
- Check that you didn't leave `"YOUR_ORS_API_KEY_HERE"` as the key value

### "No walkable route found"
- OpenRouteService couldn't find a pedestrian path at that location
- Try a different starting point, shorter distance, or location with better pedestrian infrastructure

### Search results not showing
- Confirm your internet connection is working
- Nominatim is rate-limited to 1 request/second — wait a moment between searches

### "Address not found"
- Try a nearby town name, street + city, or use the map click to pick a location
- Nominatim may not recognize very small or obscure locations

## Development

The app is vanilla JavaScript with no build step or external dependencies (besides CDN-hosted Leaflet.js). To modify:

1. Edit `.js` or `.css` files directly
2. Refresh your browser to see changes
3. Check browser console (`F12` → Console) for errors

To add features:
- **New route algorithms**: edit `route-generator.js`
- **UI changes**: edit `index.html` and `style.css`
- **Map behavior**: edit `app.js`

## Free Tier Safety

The free tier limits are generous for personal use:

- **OpenRouteService**: 2,000 requests/day = ~667 route generations (3 requests per route)
- **Nominatim**: 1 request/second, shared global pool (respect the delay)

If you find the app useful and want to self-host it permanently, both OpenRouteService and Nominatim support self-hosting with Docker.

## License

This project is provided as-is. It uses:
- **Leaflet.js** (BSD-2-Clause license)
- **OpenStreetMap** (ODbl license)
- **OpenRouteService** (AGPL-3.0 with free tier)
- **Nominatim** (ODbl license)

## Questions or Issues?

Check the plan file at `.claude/plans/i-want-to-build-delegated-cocke.md` for technical details and design decisions.
