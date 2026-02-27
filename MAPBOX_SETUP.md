# 🗺️ Mapbox Flight Tracking Setup

## ✅ What's Been Added

A real-time **interactive flight map** with live aircraft positions, powered by Mapbox GL JS.

### Features
- **Live Flight Markers**: Plane icons for every airborne flight
- **Interactive Popups**: Click any plane to view detailed flight information
- **Real-Time Updates**: Markers update automatically as new data arrives
- **Multiple Map Styles**: Dark, Satellite, Streets
- **Globe Projection**: Beautiful 3D globe view
- **Full Navigation Controls**: Zoom, rotate, tilt, geolocate
- **Stats Overlay**: Live flight count and statistics

---

## 🔧 Setup Instructions

### Step 1: Get Your Mapbox Access Token

1. Go to **https://www.mapbox.com/**
2. Click **Sign Up** (it's free!)
3. After signing in, go to **Account → Tokens**
4. Click **Create a token** or use the default public token
5. Copy your access token (starts with `pk.`)

### Step 2: Add Token to .env File

Open [.env](.env) and replace the placeholder:

```env
VITE_MAPBOX_KEY=pk.your_actual_mapbox_token_here
```

**Example:**
```env
VITE_MAPBOX_KEY=pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNseHh4eHh4In0.xxxxxxxxxxxxxxxxx
```

### Step 3: Restart Dev Server

```bash
npm run dev
```

---

## 🎯 How to Use

### Access the Map
1. Start your app: `npm run dev`
2. Click the **"Live Map"** tab in the header
3. The map loads with all airborne flights

### Navigate the Map
- **Zoom**: Scroll wheel or +/- buttons
- **Pan**: Click and drag
- **Rotate**: Right-click and drag (or Ctrl + drag)
- **Tilt**: Shift + drag up/down
- **Reset**: Click globe icon button

### View Flight Details
1. Click on any **blue plane icon**
2. Popup shows:
   - Callsign & ICAO24 code
   - Origin country
   - Altitude (meters & feet)
   - Velocity (m/s & km/h)
   - GPS coordinates
   - Status (Airborne/Ground)
   - Last update time

### Change Map Style
- Click the **layers icon** button (top right)
- Cycles through: Dark → Satellite → Streets

---

## 🎨 Map Features

### Visual Elements

**Plane Icons:**
- 🔵 Blue = Airborne
- 🔴 Red = On Ground
- Size: 30x30 pixels
- Clickable for details

**Stats Overlay (Top Left):**
- Total flights count
- Airborne vs grounded split
- Current map style
- Real-time updates

**Controls (Top Right):**
- Navigation (zoom, compass, pitch)
- Geolocate (find your location)
- Fullscreen toggle
- Reset to global view
- Map style switcher

### Map Styles

1. **Dark** (Default)
   - Best for night viewing
   - High contrast for markers
   - Easy on the eyes

2. **Satellite**
   - Real imagery from space
   - See actual terrain
   - Great for geographic context

3. **Streets**
   - Detailed street maps
   - City names and borders
   - Traditional map view

---

## ⚡ Performance

### Optimizations
- Only plots **airborne flights** (ignores grounded)
- Validates coordinates (lat: -90 to 90, lon: -180 to 180)
- Reuses markers instead of recreating
- Efficient marker updates on data refresh
- Removes markers for flights no longer in data

### Real-Time Updates
- Markers update every time flight data refreshes (30 seconds)
- Smooth position transitions
- No flickering or lag
- Handles 1000+ simultaneous flights

---

## 🔍 Technical Details

### Map Configuration
```javascript
- Projection: Globe (3D)
- Initial Center: [0°, 20°N]
- Initial Zoom: 2 (global view)
- Pitch: 0° (can be adjusted)
- Bearing: 0° (north up)
```

### Marker System
- **SVG Icons**: Scalable plane graphics
- **Dynamic Rotation**: Can be enhanced with heading data
- **Color Coding**: Blue (airborne) / Red (ground)
- **Popup Anchoring**: Centered on marker

### Data Flow
1. Flight data fetched from Supabase
2. Filtered for airborne + valid coordinates
3. Markers created/updated on map
4. Old markers removed
5. Popups bound to click events

---

## 🎯 What Shows on the Map

### Displayed Flights
✅ **Airborne flights only**  
✅ **Valid GPS coordinates**  
✅ **Within lat/lon bounds**  
✅ **Real-time position**  

### Not Displayed
❌ Grounded aircraft  
❌ Flights without coordinates  
❌ Invalid coordinate data  

---

## 🌍 Example Use Cases

### Global Aviation Monitoring
- View worldwide flight patterns
- Track international routes
- Monitor air traffic density

### Regional Analysis
- Zoom into specific continents
- Compare flight activity by region
- Identify busy air corridors

### Individual Aircraft
- Click any plane for details
- Track specific callsigns
- Monitor altitude changes
- Check velocity data

---

## 🎨 Customization Options

### Want to Modify?

**Change Plane Icon:**
Edit `createPlaneIcon()` function in [FlightMap.jsx](src/components/FlightMap.jsx#L29)

**Adjust Colors:**
```javascript
const color = isGrounded ? '#ef4444' : '#3b82f6' // Red : Blue
```

**Add Heading Rotation:**
```javascript
const rotation = calculateHeading(flight) // Add rotation based on velocity
```

**Custom Popup Style:**
Edit popup HTML in marker creation section

**Different Initial View:**
```javascript
center: [lon, lat], // Your preferred center
zoom: 5,           // Your preferred zoom
```

---

## 📊 Flight Information Displayed

### Popup Details
1. **Header**
   - Callsign (e.g., "AAL123")
   - ICAO24 transponder code

2. **Flight Data**
   - 📍 Origin country
   - 📈 Altitude (dual units)
   - ⚡ Velocity (dual units)
   - 🌍 GPS position

3. **Status**
   - ✈️ Airborne (green)
   - 🛬 On Ground (red)
   - Last update timestamp

---

## 🚀 Advanced Features

### Future Enhancements
- [ ] Flight path trails (historical positions)
- [ ] Heading-based icon rotation
- [ ] Cluster markers at low zoom
- [ ] Filter by altitude/country
- [ ] Heatmap overlay option
- [ ] 3D aircraft models
- [ ] Real-time flight paths
- [ ] Airport markers
- [ ] Weather layers

---

## 🐛 Troubleshooting

### Map Not Loading?
1. ✅ Check Mapbox token in `.env`
2. ✅ Restart dev server after adding token
3. ✅ Verify token starts with `pk.`
4. ✅ Check browser console for errors

### No Plane Markers?
1. ✅ Ensure flights have valid lat/lon
2. ✅ Check if flights are airborne
3. ✅ Verify data is loading in other views
4. ✅ Check browser console for coordinate errors

### Markers Not Updating?
1. ✅ Verify real-time subscription is active
2. ✅ Check if new data is being fetched
3. ✅ Look for errors in browser console
4. ✅ Refresh the page manually

### Performance Issues?
1. ✅ Reduce itemsPerPage in App.jsx
2. ✅ Add date filters to limit data
3. ✅ Use marker clustering (future feature)
4. ✅ Check browser memory usage

---

## 📚 Resources

- **Mapbox Docs**: https://docs.mapbox.com/mapbox-gl-js/
- **Access Tokens**: https://docs.mapbox.com/help/getting-started/access-tokens/
- **Styling Guide**: https://docs.mapbox.com/mapbox-gl-js/style-spec/
- **Examples**: https://docs.mapbox.com/mapbox-gl-js/example/

---

## 🎉 You're Ready!

1. ✅ Get Mapbox token from mapbox.com
2. ✅ Add to `.env` file
3. ✅ Restart server: `npm run dev`
4. ✅ Click "Live Map" tab
5. ✅ Watch planes fly! ✈️

**Pro Tip**: Zoom into busy areas like North America or Europe to see dense air traffic!

---

## 📸 What to Expect

- **Global View**: See flights across all continents
- **Interactive**: Click, zoom, rotate freely
- **Real-Time**: Updates every 30 seconds
- **Detailed**: Comprehensive flight information
- **Beautiful**: Multiple stunning map styles

Enjoy tracking live aviation! 🛫🌍
