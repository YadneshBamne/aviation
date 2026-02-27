import { useState, useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { Plane, Globe, Map as MapIcon, Layers } from 'lucide-react'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_KEY

const FlightMap = ({ flights }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef({})
  const previousPositions = useRef({}) // Store previous positions for heading calculation
  const [mapStyle, setMapStyle] = useState('dark')
  const [mapLoaded, setMapLoaded] = useState(false)

  const mapStyles = {
    satellite: 'mapbox://styles/mapbox/satellite-v9',
    streets: 'mapbox://styles/mapbox/streets-v12',
    light: 'mapbox://styles/mapbox/light-v11',
    dark: 'mapbox://styles/mapbox/dark-v11',
    outdoors: 'mapbox://styles/mapbox/outdoors-v12'
  }

  const toggleMapStyle = () => {
    const styles = ['dark', 'satellite', 'streets']
    const currentIndex = styles.indexOf(mapStyle)
    const newStyle = styles[(currentIndex + 1) % styles.length]
    setMapStyle(newStyle)
    if (map.current) {
      map.current.setStyle(mapStyles[newStyle])
    }
  }

  // Calculate bearing/heading between two coordinates
  const calculateBearing = (lat1, lon1, lat2, lon2) => {
    const toRadians = (deg) => deg * (Math.PI / 180)
    const toDegrees = (rad) => rad * (180 / Math.PI)
    
    const φ1 = toRadians(lat1)
    const φ2 = toRadians(lat2)
    const Δλ = toRadians(lon2 - lon1)
    
    const y = Math.sin(Δλ) * Math.cos(φ2)
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
    const θ = Math.atan2(y, x)
    
    const bearing = (toDegrees(θ) + 360) % 360
    return bearing
  }

  // Create plane icon SVG
  const createPlaneIcon = (rotation = 0, isGrounded = false) => {
    const color = isGrounded ? '#ef4444' : '#3b82f6'
    const size = 32
    
    const svg = `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(${rotation} 12 12)">
          <!-- Airplane body -->
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" 
                fill="${color}" 
                stroke="#ffffff" 
                stroke-width="0.8"
                stroke-linejoin="round"
                opacity="0.95"/>
          <!-- Dotted line trail -->
          <line x1="12" y1="12" x2="12" y2="24" 
                stroke="${color}" 
                stroke-width="2" 
                stroke-dasharray="2,3" 
                opacity="0.4"
                stroke-linecap="round"/>
        </g>
      </svg>
    `
    
    const el = document.createElement('div')
    el.innerHTML = svg
    el.style.width = `${size}px`
    el.style.height = `${size}px`
    el.style.cursor = 'pointer'
    return el
  }

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyles[mapStyle],
      center: [0, 20],
      zoom: 2,
      pitch: 0,
      bearing: 0,
      projection: 'globe'
    })

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl({
      visualizePitch: true,
      showCompass: true,
      showZoom: true
    }), 'top-right')

    map.current.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true
    }), 'top-right')

    map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right')

    // Custom Reset View Control
    class ResetViewControl {
      onAdd(map) {
        this._map = map
        this._container = document.createElement('div')
        this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group'
        this._container.innerHTML = `
          <button class="control-button" title="Reset to Global View">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>
            </svg>
          </button>
        `
        this._container.addEventListener('click', () => {
          map.flyTo({ center: [0, 20], zoom: 2, pitch: 0, bearing: 0, duration: 2000 })
        })
        return this._container
      }
      onRemove() {
        this._container.parentNode.removeChild(this._container)
        this._map = undefined
      }
    }
    map.current.addControl(new ResetViewControl(), 'top-right')

    // Custom Map Style Toggle Control
    class MapStyleControl {
      onAdd(map) {
        this._map = map
        this._container = document.createElement('div')
        this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group'
        this._container.innerHTML = `
          <button id="style-toggle-btn" class="control-button" title="Toggle Map Style">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>
            </svg>
          </button>
        `
        return this._container
      }
      onRemove() {
        this._container.parentNode.removeChild(this._container)
        this._map = undefined
      }
    }
    map.current.addControl(new MapStyleControl(), 'top-right')

    setTimeout(() => {
      const styleBtn = document.getElementById('style-toggle-btn')
      if (styleBtn) {
        styleBtn.addEventListener('click', toggleMapStyle)
      }
    }, 100)

    map.current.on('style.load', () => {
      map.current.setFog({
        'horizon-blend': 0.1,
        'color': '#242B4B',
        'high-color': '#161B36',
        'space-color': '#0B1026',
        'star-intensity': 0.2
      })
    })

    map.current.on('load', () => {
      setMapLoaded(true)
    })

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
      setMapLoaded(false)
    }
  }, [])

  // Update flight markers
  useEffect(() => {
    if (!mapLoaded || !map.current) return

    const airborneFlights = flights.filter(f => 
      !f.on_ground && 
      f.latitude && 
      f.longitude &&
      f.latitude >= -90 && f.latitude <= 90 &&
      f.longitude >= -180 && f.longitude <= 180
    )

    // Remove markers for flights no longer in data
    Object.keys(markersRef.current).forEach(key => {
      if (!airborneFlights.find(f => `${f.icao24}-${f.callsign}` === key)) {
        markersRef.current[key].remove()
        delete markersRef.current[key]
        delete previousPositions.current[key] // Clean up position history
      }
    })

    // Add or update markers
    airborneFlights.forEach(flight => {
      const key = `${flight.icao24}-${flight.callsign || 'unknown'}`
      
      // Calculate heading from previous position
      let heading = 0
      const prevPos = previousPositions.current[key]
      if (prevPos && (prevPos.lat !== flight.latitude || prevPos.lon !== flight.longitude)) {
        heading = calculateBearing(prevPos.lat, prevPos.lon, flight.latitude, flight.longitude)
      }
      
      // Store current position for next update
      previousPositions.current[key] = {
        lat: flight.latitude,
        lon: flight.longitude
      }
      
      if (markersRef.current[key]) {
        // Update existing marker position and rotation
        markersRef.current[key].setLngLat([flight.longitude, flight.latitude])
        
        // Update icon rotation if heading changed
        const newIcon = createPlaneIcon(heading, flight.on_ground)
        markersRef.current[key].getElement().replaceWith(newIcon)
      } else {
        // Create new marker
        const el = createPlaneIcon(heading, flight.on_ground)
        
        const popup = new mapboxgl.Popup({
          offset: 15,
          closeButton: true,
          closeOnClick: false,
          maxWidth: '320px',
          className: 'flight-popup'
        }).setHTML(`
          <div style="background: #0f172a; color: white; padding: 16px; border-radius: 12px; min-width: 280px; font-family: system-ui, -apple-system, sans-serif;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.1);">
              <div style="background: linear-gradient(135deg, #3b82f6, #2563eb); padding: 10px; border-radius: 10px; display: flex;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="0.5">
                  <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
              </div>
              <div>
                <div style="font-size: 18px; font-weight: 700; color: #f1f5f9; margin-bottom: 2px;">
                  ${flight.callsign?.trim() || 'Unknown'}
                </div>
                <div style="font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">
                  ${flight.icao24}
                </div>
              </div>
            </div>

            <div style="display: grid; gap: 10px;">
              ${[
                { 
                  icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', 
                  label: 'Origin', 
                  value: flight.origin_country || 'Unknown' 
                },
                { 
                  icon: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>', 
                  label: 'Altitude', 
                  value: flight.altitude 
                    ? `${Math.round(flight.altitude).toLocaleString()} m (${Math.round(flight.altitude * 3.28084).toLocaleString()} ft)`
                    : 'N/A' 
                },
                { 
                  icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', 
                  label: 'Velocity', 
                  value: flight.velocity 
                    ? `${Math.round(flight.velocity)} m/s (${Math.round(flight.velocity * 3.6)} km/h)`
                    : 'N/A' 
                },
                { 
                  icon: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', 
                  label: 'Position', 
                  value: `${flight.latitude.toFixed(4)}°, ${flight.longitude.toFixed(4)}°` 
                }
              ].map(item => `
                <div style="display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.03); padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.06);">
                  <div style="flex-shrink: 0; opacity: 0.5;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      ${item.icon}
                    </svg>
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 10px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px;">
                      ${item.label}
                    </div>
                    <div style="font-size: 13px; font-weight: 500; color: #e2e8f0;">
                      ${item.value}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: space-between;">
              <div style="font-size: 10px; color: #64748b;">
                Last update: ${new Date(flight.snapshot_time).toLocaleTimeString()}
              </div>
              <div style="background: ${flight.on_ground ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}; color: ${flight.on_ground ? '#fca5a5' : '#86efac'}; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
                ${flight.on_ground ? '🛬 Ground' : '✈️ Airborne'}
              </div>
            </div>
          </div>
        `)

        const marker = new mapboxgl.Marker({
          element: el,
          anchor: 'center'
        })
          .setLngLat([flight.longitude, flight.latitude])
          .setPopup(popup)
          .addTo(map.current)

        markersRef.current[key] = marker
      }
    })
  }, [flights, mapLoaded])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      {/* Stats Overlay */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 1,
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '20px',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        maxWidth: '280px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex'
          }}>
            <Plane size={18} color="white" />
          </div>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#f1f5f9' }}>
            Live Flights
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { 
              label: 'Total Flights', 
              value: flights.length,
              icon: <Globe size={14} />
            },
            { 
              label: 'Airborne', 
              value: flights.filter(f => !f.on_ground).length,
              icon: <Plane size={14} />,
              color: '#22c55e'
            },
            { 
              label: 'On Ground', 
              value: flights.filter(f => f.on_ground).length,
              icon: <MapIcon size={14} />,
              color: '#ef4444'
            },
            { 
              label: 'Map Style', 
              value: mapStyle.charAt(0).toUpperCase() + mapStyle.slice(1),
              icon: <Layers size={14} />
            }
          ].map((stat, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ color: stat.color || '#94a3b8' }}>
                  {stat.icon}
                </div>
                <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500' }}>
                  {stat.label}
                </span>
              </div>
              <span style={{ 
                fontSize: '14px', 
                fontWeight: '700', 
                color: stat.color || '#f1f5f9' 
              }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '14px',
          padding: '10px',
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          borderRadius: '8px',
          fontSize: '11px',
          color: '#93c5fd',
          textAlign: 'center',
          lineHeight: '1.4'
        }}>
          Click on any plane marker for details
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapContainer} style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%' 
      }} />

      {/* Custom popup styles */}
      <style>{`
        .flight-popup .mapboxgl-popup-content {
          padding: 0 !important;
          background: transparent !important;
          box-shadow: 0 24px 60px rgba(0,0,0,0.9) !important;
          border-radius: 12px !important;
        }
        .flight-popup .mapboxgl-popup-tip {
          border-top-color: #0f172a !important;
        }
        .flight-popup .mapboxgl-popup-close-button {
          color: #94a3b8;
          font-size: 20px;
          padding: 8px 12px;
          right: 4px;
          top: 4px;
        }
        .flight-popup .mapboxgl-popup-close-button:hover {
          color: #f1f5f9;
          background: rgba(255,255,255,0.1);
          border-radius: 6px;
        }
      `}</style>
    </div>
  )
}

export default FlightMap
