# Bug Fixes - Route Switching & GPX Export

## Issues Found & Fixed

### Bug 1: Route Buttons Always Show Route 1 ❌→✓

**Problem:**
Clicking "Route 2" or "Route 3" buttons didn't actually switch the highlighted route. The button highlight always jumped back to Route 1.

**Root Cause:**
In the `showResults()` function, when creating the alternate route buttons, the code was hardcoded to always mark button 0 as active:

```javascript
// BROKEN:
if (index === 0) btn.classList.add("active");  // Always route 1!
```

The issue was that `highlightRoute()` calls `showResults()` to refresh the results panel. Even though `highlightRoute()` updated the button states, `showResults()` would **recreate all the buttons** and reset them with the hardcoded `index === 0` check, overwriting any manual updates.

**Solution:**
Check the current active route index instead:

```javascript
// FIXED:
if (index === state.activeRouteIndex) btn.classList.add("active");
```

Now when buttons are recreated, they use the actual state value instead of hardcoding to 0.

---

### Bug 2: GPX Export Button Listeners Accumulate ❌→✓

**Problem:**
Every time you switched routes, a new event listener was added to the GPX export button without removing the old one. This could cause multiple exports or unexpected behavior.

**Root Cause:**
```javascript
// BROKEN - in showResults():
document
  .getElementById("gpx-btn")
  .addEventListener("click", () => exportGPX(route));
```

Since `showResults()` is called every time you switch routes, this line would run multiple times, adding multiple listeners to the same button.

**Solution:**
Move the listener setup to `initMap()` where it runs only once, and have it always export the currently active route:

```javascript
// FIXED - in initMap():
document
  .getElementById("gpx-btn")
  .addEventListener("click", () => {
    const activeRoute = state.currentRoutes[state.activeRouteIndex];
    if (activeRoute) {
      exportGPX(activeRoute);
    }
  });
```

---

## Testing the Fix

1. Find a set of routes → you should see "Route 1", "Route 2", "Route 3" buttons
2. Click "Route 2" → Route 2 should now be highlighted with a thick blue line, and the results panel should update
3. Click "Route 3" → Route 3 should be highlighted
4. Click "Route 1" → back to Route 1
5. Click "Export GPX" → should download the currently selected route (not all three)

---

## Technical Details for a Senior Geo-Spatial Engineer

These bugs are classic UI state management issues that emerge when:

1. **Button state isn't tied to source of truth** — The button active state was hardcoded instead of derived from `state.activeRouteIndex`, violating the principle that derived state should never be cached independently.

2. **Event listener setup in render functions** — Calling `addEventListener()` in `showResults()` (a render/display function) is a common pattern in vanilla JS, but without cleanup it causes listener accumulation. The fix follows React/Vue best practices: move listener setup to initialization.

3. **State synchronization during updates** — When `highlightRoute()` manually updated button styles and then called `showResults()`, the manual updates were immediately overwritten. This is a classic "stale closure" pattern. The fix ensures state is single-source-of-truth.

The fixes maintain the existing architecture while eliminating state inconsistencies. No changes to the core routing algorithm or API integration.

---

## Files Changed

- `app.js` — 2 fixes in lines 68-76 and 403
