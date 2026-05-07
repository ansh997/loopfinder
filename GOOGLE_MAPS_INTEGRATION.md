# Google Maps Integration Guide

Now you can save your routes and seamlessly work with Google Maps! Three export options:

## 1. 🗺️ Open in Google Maps (Recommended for Navigation)

**What it does:**
- Opens your route directly in Google Maps in a new tab
- Shows the route with turn-by-turn navigation
- Works on mobile and desktop

**How to use:**
1. Find a route in the Loop Finder
2. Click **"Open in Google Maps"** button
3. Google Maps opens with your route

**How it works technically:**
- The app extracts waypoints from the route every ~100m
- Creates a directions URL with these waypoints
- Opens it in Google Maps, which provides navigation

**Limitations:**
- Google Maps Directions API has a 25-waypoint limit (we handle this automatically)
- Best for navigation; doesn't persist—once you close the tab, the route is lost

---

## 2. 📥 Export as KML (Best for Google My Maps)

**What it does:**
- Downloads a KML file (Google's native map format)
- Can be imported into Google My Maps for custom map creation
- Perfect for sharing via Google My Maps

**How to use:**
1. Find a route in the Loop Finder
2. Click **"Export as KML"** button
3. Save the `loop-route.kml` file
4. Go to https://mymaps.google.com
5. Click **"Create a new map"** → **"Import Layer"** → select your KML file
6. Your route is now on a custom Google Map
7. You can share the map via link: **Share** button in Google My Maps

**Advantages:**
- Persistent — saved in Google My Maps
- Shareable — generate a link and send to friends
- Can add multiple layers and customize
- Works on mobile when you access the map via link

**File format:**
- KML (Keyhole Markup Language)
- Native to Google products
- Also compatible with Earth, ArcGIS, and other GIS tools

---

## 3. 📥 Export as GPX (Best for GPS Devices)

**What it does:**
- Downloads a GPX file (standard GPS format)
- Directly usable on running watches and cycling computers

**How to use:**
1. Find a route in the Loop Finder
2. Click **"Export as GPX"** button
3. Upload the `loop-route.gpx` file to:
   - **Garmin Connect** (Garmin watches)
   - **Strava** (for activity logging)
   - **Apple Health** (Apple Watch)
   - Any device that supports GPX

**File format:**
- GPX (GPS Exchange Format)
- Standard for outdoor devices
- Works offline

---

## Comparison Table

| Feature | Google Maps | KML (My Maps) | GPX |
|---|---|---|---|
| **Navigation** | ✓ Turn-by-turn | ✗ No nav | ✗ No nav |
| **Persistent** | ✗ Temporary | ✓ Saved | ✗ File only |
| **Shareable** | 🔗 URL | ✓ My Maps link | 📧 Email/upload |
| **GPS Devices** | ✗ | ✗ | ✓ Native |
| **Mobile** | ✓ Phone nav | ✓ Browser | ✓ Upload to watch |
| **Offline** | ✗ | ✓ My Maps | ✓ |
| **Editing** | ✗ | ✓ Edit on map | ✗ |

---

## Typical Workflows

### Workflow 1: Quick Navigation (Phone)
1. Find route in Loop Finder
2. Click **"Open in Google Maps"**
3. Follow turn-by-turn navigation on phone
4. **No file needed** — everything happens in the browser

### Workflow 2: Save & Share (Desktop)
1. Find route in Loop Finder
2. Click **"Export as KML"**
3. Go to Google My Maps
4. Import the KML file
5. Share the map link with friends
6. They can view it on any device via link (no signup needed)

### Workflow 3: Use on GPS Watch (Garmin, Apple Watch)
1. Find route in Loop Finder
2. Click **"Export as GPX"**
3. Upload to Garmin Connect / Strava / Apple Health
4. Sync to your watch
5. Use for offline navigation during your run/walk

### Workflow 4: Mixed Approach
- **Planning on desktop**: Use KML + Google My Maps for route design
- **Navigation on mobile**: Use "Open in Google Maps" while running
- **Activity tracking**: Export GPX for Strava after your run

---

## Tips & Tricks

**Using waypoint-based navigation:**
When you click "Open in Google Maps", the route is created using waypoints. Google Maps will try to snap these to roads, which might add slight variations. It's accurate for navigation but may differ slightly from the loop shown in our app.

**Sharing My Maps without signing in:**
Google My Maps links can be viewed by anyone with the link, even without a Google account. Great for sharing routes with friends who don't use Strava/Garmin.

**Editing KML routes in My Maps:**
After importing to My Maps, you can:
- Add labels or photos
- Adjust the route by dragging
- Add multiple layers (e.g., "Morning route" + "Evening route")
- Print or download as PDF

**Privacy:**
- "Open in Google Maps" URLs are temporary — not saved anywhere
- KML files are only saved where YOU save them
- My Maps can be kept private or shared as needed

---

## Troubleshooting

**"Open in Google Maps" opens a blank page**
→ Check your internet connection. The URL needs to be transmitted to Google's servers.

**KML file won't import to My Maps**
→ Make sure you're importing to a new map. Go to **Create a new map** first, then **Import Layer**.

**Google Maps shows a different route than my app**
→ Google's routing algorithm may differ from OpenRouteService. The waypoints are the same; Google just connects them differently. For navigation accuracy, what matters is that you follow the waypoints.

**Can't upload GPX to my device**
→ Different devices have different methods. Check your device manufacturer's help (e.g., Garmin.com, support.apple.com).
