import { useState, useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { Plane, Globe, Map as MapIcon, Layers } from 'lucide-react'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_KEY

const FlightMap = ({ flights }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef({})
  const flightPathsRef = useRef({}) // Track flight paths
  const [mapStyle, setMapStyle] = useState('dark')
  const [mapLoaded, setMapLoaded] = useState(false)
  const [selectedFlight, setSelectedFlight] = useState(null)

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

  // Determine plane size based on aircraft type
  const getPlaneSize = (flight) => {
    // You can expand this based on actual aircraft types in your data
    const altitude = flight.altitude || 0
    const velocity = flight.velocity || 0
    
    // Larger planes typically fly higher and faster
    if (altitude > 10000 || velocity > 250) return 45 // Large aircraft
    if (altitude > 5000 || velocity > 150) return 35  // Medium aircraft  
    return 28 // Small aircraft
  }

  // Create plane icon using inline SVG airplane shape
  const createPlaneIcon = (rotation = 0, isGrounded = false, size = 35) => {
    const color = isGrounded ? '#ef4444' : '#fbbf24' // Yellow for airborne, red for grounded
    
    const svg = `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(${rotation} 24 24)">
          <path d="M24 2 L26 18 L38 18 L40 22 L26 22 L26 36 L32 40 L32 42 L24 40 L16 42 L16 40 L22 36 L22 22 L8 22 L10 18 L22 18 L24 2 Z" 
                fill="${color}" 
                stroke="#1e293b" 
                stroke-width="1.5"
                opacity="0.95"/>
        </g>
      </svg>
    `
    
    const el = document.createElement('div')
    el.innerHTML = svg
    el.style.width = `${size}px`
    el.style.height = `${size}px`
    el.style.cursor = 'pointer'
    el.style.display = 'flex'
    el.style.alignItems = 'center'
    el.style.justifyContent = 'center'
    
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

  // Update flight markers and paths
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
        markersRef.current[key].marker.remove()
        delete markersRef.current[key]
        
        // Remove path from map
        if (map.current.getLayer(`path-${key}`)) {
          map.current.removeLayer(`path-${key}`)
          map.current.removeSource(`path-${key}`)
        }
        delete flightPathsRef.current[key]
      }
    })

    // Add or update markers
    airborneFlights.forEach(flight => {
      const key = `${flight.icao24}-${flight.callsign || 'unknown'}`
      const currentPosition = [flight.longitude, flight.latitude]
      
      if (markersRef.current[key]) {
        // Update existing marker position
        markersRef.current[key].marker.setLngLat(currentPosition)
        
        // Update flight path
        if (!flightPathsRef.current[key]) {
          flightPathsRef.current[key] = []
        }
        flightPathsRef.current[key].push(currentPosition)
        
        // Update path line on map
        if (map.current.getSource(`path-${key}`)) {
          map.current.getSource(`path-${key}`).setData({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: flightPathsRef.current[key]
            }
          })
        }
      } else {
        // Create new marker with random rotation and varying size
        const randomRotation = Math.floor(Math.random() * 360)
        const planeSize = getPlaneSize(flight)
        const el = createPlaneIcon(randomRotation, flight.on_ground, planeSize)
        
        // Add click handler
        el.addEventListener('click', () => {
          setSelectedFlight(flight)
        })

        const marker = new mapboxgl.Marker({
          element: el,
          anchor: 'center',
          pitchAlignment: 'viewport', // Keep icon constant size on zoom
          rotationAlignment: 'viewport' // Keep rotation fixed
        })
          .setLngLat(currentPosition)
          .addTo(map.current)

        markersRef.current[key] = { 
          marker,
          rotation: randomRotation,
          size: planeSize
        }
        
        // Initialize flight path
        flightPathsRef.current[key] = [currentPosition]
        
        // Add path line to map
        if (!map.current.getSource(`path-${key}`)) {
          map.current.addSource(`path-${key}`, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: flightPathsRef.current[key]
              }
            }
          })
          
          map.current.addLayer({
            id: `path-${key}`,
            type: 'line',
            source: `path-${key}`,
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 2,
              'line-opacity': 0.6,
              'line-dasharray': [2, 2]
            }
          })
        }
      }
    })
  }, [flights, mapLoaded])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      {/* Left Side Panel - Flight Details */}
      {selectedFlight && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 2,
          width: '380px',
          height: '100vh',
          background: 'rgba(15, 23, 42, 0.98)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '4px 0 24px rgba(0, 0, 0, 0.5)',
          overflowY: 'auto',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          {/* Close Button */}
          <button 
            onClick={() => setSelectedFlight(null)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#94a3b8',
              fontSize: '24px',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
              e.currentTarget.style.color = '#f1f5f9'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.color = '#94a3b8'
            }}
          >
            ×
          </button>

          {/* Flight Header */}
          <div style={{ padding: '24px 24px 20px 24px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              padding: '20px',
              borderRadius: '16px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  padding: '12px',
                  borderRadius: '12px',
                  display: 'flex'
                }}>
                  <Plane size={28} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: '700', 
                    color: 'white',
                    marginBottom: '4px'
                  }}>
                    {selectedFlight.callsign?.trim() || 'Unknown Flight'}
                  </div>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '600', 
                    color: 'rgba(255, 255, 255, 0.8)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    {selectedFlight.icao24}
                  </div>
                </div>
              </div>
              
              <div style={{
                background: selectedFlight.on_ground ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)',
                color: 'white',
                padding: '10px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                textAlign: 'center'
              }}>
                {selectedFlight.on_ground ? '🛬 On Ground' : '✈️ Airborne'}
              </div>
            </div>

            {/* Flight Details Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                {
                  icon: <Globe size={20} />,
                  label: 'Origin Country',
                  value: selectedFlight.origin_country || 'Unknown'
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
                  </svg>,
                  label: 'Altitude',
                  value: selectedFlight.altitude 
                    ? `${Math.round(selectedFlight.altitude).toLocaleString()} m`
                    : 'N/A',
                  subvalue: selectedFlight.altitude 
                    ? `${Math.round(selectedFlight.altitude * 3.28084).toLocaleString()} ft`
                    : ''
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>,
                  label: 'Velocity',
                  value: selectedFlight.velocity 
                    ? `${Math.round(selectedFlight.velocity)} m/s`
                    : 'N/A',
                  subvalue: selectedFlight.velocity 
                    ? `${Math.round(selectedFlight.velocity * 3.6)} km/h`
                    : ''
                },
                {
                  icon: <MapIcon size={20} />,
                  label: 'Position',
                  value: `${selectedFlight.latitude.toFixed(4)}° N`,
                  subvalue: `${selectedFlight.longitude.toFixed(4)}° E`
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>,
                  label: 'Last Update',
                  value: new Date(selectedFlight.snapshot_time).toLocaleTimeString(),
                  subvalue: new Date(selectedFlight.snapshot_time).toLocaleDateString()
                }
              ].map((item, i) => (
                <div 
                  key={i}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                    <div style={{ color: '#3b82f6' }}>
                      {item.icon}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#64748b',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {item.label}
                    </div>
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#f1f5f9',
                    marginLeft: '32px'
                  }}>
                    {item.value}
                  </div>
                  {item.subvalue && (
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#94a3b8',
                      marginLeft: '32px',
                      marginTop: '4px'
                    }}>
                      {item.subvalue}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Flight Path Info */}
            <div style={{
              marginTop: '20px',
              padding: '16px',
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '12px'
            }}>
              <div style={{ 
                fontSize: '12px', 
                fontWeight: '600', 
                color: '#93c5fd',
                marginBottom: '8px'
              }}>
                📍 Flight Path
              </div>
              <div style={{ fontSize: '13px', color: '#bfdbfe', lineHeight: '1.6' }}>
                Tracking live flight path with {flightPathsRef.current[`${selectedFlight.icao24}-${selectedFlight.callsign || 'unknown'}`]?.length || 0} position updates
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Overlay */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: selectedFlight ? '400px' : '20px',
        zIndex: 1,
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '20px',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        maxWidth: '280px',
        transition: 'left 0.3s ease'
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
          Click on any plane to view details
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
    </div>
  )
}

export default FlightMap
