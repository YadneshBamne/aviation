import React from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

const AirlineCharts = ({ flights }) => {
  // Extract airline codes from callsigns (first 3 characters)
  const airlineData = flights
    .filter(f => f.callsign && f.callsign.trim().length >= 3)
    .reduce((acc, flight) => {
      const airline = flight.callsign.trim().substring(0, 3)
      acc[airline] = (acc[airline] || 0) + 1
      return acc
    }, {})

  const topAirlines = Object.entries(airlineData)
    .map(([airline, count]) => ({ airline, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  // Country distribution
  const countryData = flights.reduce((acc, flight) => {
    acc[flight.origin_country] = (acc[flight.origin_country] || 0) + 1
    return acc
  }, {})

  const topCountries = Object.entries(countryData)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  // Airline distribution for pie chart
  const airlinePieData = Object.entries(airlineData)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className='bg-gray-800 border border-gray-700 p-3 rounded-lg shadow-lg'>
          <p className='text-white font-medium'>{payload[0].payload.airline || payload[0].payload.country || payload[0].name}</p>
          <p className='text-blue-400'>Flights: {payload[0].value}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
      {/* Top Airlines Bar Chart */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6'>
        <h3 className='text-white text-xl font-bold mb-4'>Top 10 Airlines</h3>
        <ResponsiveContainer width='100%' height={300}>
          <BarChart data={topAirlines} layout='horizontal'>
            <CartesianGrid strokeDasharray='3 3' stroke='#374151' />
            <XAxis 
              dataKey='airline' 
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
            />
            <YAxis 
              stroke='#9ca3af'
              tick={{ fill: '#9ca3af' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey='count' fill='#3b82f6' radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Airline Distribution Pie Chart */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6'>
        <h3 className='text-white text-xl font-bold mb-4'>Airline Distribution</h3>
        <ResponsiveContainer width='100%' height={300}>
          <PieChart>
            <Pie
              data={airlinePieData}
              cx='50%'
              cy='50%'
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill='#8884d8'
              dataKey='value'
            >
              {airlinePieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Top Countries Bar Chart */}
      <div className='bg-gray-900 border border-gray-800 rounded-lg p-6 lg:col-span-2'>
        <h3 className='text-white text-xl font-bold mb-4'>Flights per Country (Top 10)</h3>
        <ResponsiveContainer width='100%' height={300}>
          <BarChart data={topCountries} layout='vertical'>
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
              tick={{ fill: '#9ca3af' }}
              width={150}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey='count' fill='#10b981' radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default AirlineCharts
