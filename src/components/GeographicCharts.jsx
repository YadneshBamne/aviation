import React from 'react'
import { BarChart, Bar, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

const GeographicCharts = ({ flights }) => {
  // Region classification
  const classifyRegion = (country) => {
    const regions = {
      'North America': ['United States', 'Canada', 'Mexico'],
      'South America': ['Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Venezuela'],
      'Europe': ['United Kingdom', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands', 'Russia', 'Turkey'],
      'Asia': ['China', 'Japan', 'South Korea', 'India', 'Singapore', 'Thailand', 'Malaysia', 'Indonesia'],
      'Middle East': ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Israel', 'Iran'],
      'Africa': ['Egypt', 'South Africa', 'Kenya', 'Nigeria', 'Morocco'],
      'Oceania': ['Australia', 'New Zealand']
    }

    for (const [region, countries] of Object.entries(regions)) {
      if (countries.includes(country)) return region
    }
    return 'Other'
  }

  // Flights by region
  const regionData = flights.reduce((acc, flight) => {
    const region = classifyRegion(flight.origin_country)
    acc[region] = (acc[region] || 0) + 1
    return acc
  }, {})

  const regionChartData = Object.entries(regionData)
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count)

  // Altitude distribution by country (top 10 countries)
  const countryAltitudes = flights
    .filter(f => !f.on_ground && f.altitude)
    .reduce((acc, flight) => {
      if (!acc[flight.origin_country]) {
        acc[flight.origin_country] = { sum: 0, count: 0 }
      }
      acc[flight.origin_country].sum += flight.altitude
      acc[flight.origin_country].count += 1
      return acc
    }, {})

  const avgAltitudeByCountry = Object.entries(countryAltitudes)
    .map(([country, data]) => ({
      country,
      avgAltitude: Math.round(data.sum / data.count),
      flights: data.count
    }))
    .filter(d => d.flights >= 3)
    .sort((a, b) => b.avgAltitude - a.avgAltitude)
    .slice(0, 10)

  // Simple geographic scatter (lat/lon positions)
  const geoPositions = flights
    .filter(f => f.latitude && f.longitude && !f.on_ground)
    .map(f => ({
      lat: f.latitude,
      lon: f.longitude,
      callsign: f.callsign,
      altitude: f.altitude
    }))

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className='bg-gray-800 border border-gray-700 p-3 rounded-lg shadow-lg'>
          <p className='text-white font-medium'>{payload[0].payload.region || payload[0].payload.country || payload[0].payload.callsign}</p>
          {payload[0].payload.count && <p className='text-blue-400'>Flights: {payload[0].payload.count}</p>}
          {payload[0].payload.avgAltitude && <p className='text-purple-400'>Avg Altitude: {payload[0].payload.avgAltitude}m</p>}
          {payload[0].payload.lat && (
            <>
              <p className='text-green-400'>Lat: {payload[0].payload.lat.toFixed(2)}</p>
              <p className='text-green-400'>Lon: {payload[0].payload.lon.toFixed(2)}</p>
            </>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
      {/* Flights by Region */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6'>
        <h3 className='text-white text-xl font-bold mb-4'>Flights by Region</h3>
        <ResponsiveContainer width='100%' height={300}>
          <BarChart data={regionChartData}>
            <CartesianGrid strokeDasharray='3 3' stroke='#374151' />
            <XAxis 
              dataKey='region' 
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              angle={-45}
              textAnchor='end'
              height={80}
            />
            <YAxis 
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey='count' radius={[8, 8, 0, 0]}>
              {regionChartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Average Altitude by Country */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6'>
        <h3 className='text-white text-xl font-bold mb-4'>Avg Altitude by Country</h3>
        <ResponsiveContainer width='100%' height={300}>
          <BarChart data={avgAltitudeByCountry} layout='vertical'>
            <CartesianGrid strokeDasharray='3 3' stroke='#374151' />
            <XAxis 
              type='number'
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
            />
            <YAxis 
              type='category'
              dataKey='country'
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af', fontSize: 11 }}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey='avgAltitude' fill='#8b5cf6' radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Geographic Scatter Plot */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6 lg:col-span-2'>
        <h3 className='text-white text-xl font-bold mb-4'>
          Flight Positions (Lat/Lon) - {geoPositions.length} Airborne
        </h3>
        <ResponsiveContainer width='100%' height={400}>
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid stroke='#374151' />
            <XAxis 
              type='number' 
              dataKey='lon' 
              name='Longitude'
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
              domain={[-180, 180]}
            />
            <YAxis 
              type='number' 
              dataKey='lat' 
              name='Latitude'
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
              domain={[-90, 90]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter 
              name='Flights' 
              data={geoPositions} 
              fill='#3b82f6'
              fillOpacity={0.6}
            />
          </ScatterChart>
        </ResponsiveContainer>
        <div className='text-gray-400 text-sm mt-2 text-center'>
          Each point represents an active flight's current position
        </div>
      </div>
    </div>
  )
}

export default GeographicCharts
