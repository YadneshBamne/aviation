import React from 'react'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const FlightTimeline = ({ flights }) => {
  // Group flights by time intervals (every 5 minutes for the last hour)
  const now = new Date()
  const timeIntervals = []
  
  // Create 12 intervals of 5 minutes each (covering last hour)
  for (let i = 11; i >= 0; i--) {
    const intervalTime = new Date(now.getTime() - (i * 5 * 60 * 1000))
    timeIntervals.push({
      time: intervalTime,
      label: intervalTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      airborne: 0,
      grounded: 0,
      total: 0
    })
  }

  // Count flights in each interval
  flights.forEach(flight => {
    const flightTime = new Date(flight.snapshot_time)
    const intervalIndex = timeIntervals.findIndex((interval, idx) => {
      const nextInterval = timeIntervals[idx + 1]
      if (!nextInterval) return flightTime >= interval.time
      return flightTime >= interval.time && flightTime < nextInterval.time
    })

    if (intervalIndex >= 0) {
      timeIntervals[intervalIndex].total++
      if (flight.on_ground) {
        timeIntervals[intervalIndex].grounded++
      } else {
        timeIntervals[intervalIndex].airborne++
      }
    }
  })

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className='bg-gray-800 border border-gray-700 p-3 rounded-lg shadow-lg'>
          <p className='text-white font-medium mb-2'>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className='bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8'>
      <h3 className='text-white text-xl font-bold mb-4'>Flight Activity Timeline</h3>
      <ResponsiveContainer width='100%' height={300}>
        <AreaChart data={timeIntervals}>
          <CartesianGrid strokeDasharray='3 3' stroke='#374151' />
          <XAxis 
            dataKey='label' 
            stroke='#9ca3af'
            tick={{ fill: '#9ca3af', fontSize: 12 }}
          />
          <YAxis 
            stroke='#9ca3af'
            tick={{ fill: '#9ca3af' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#9ca3af' }} />
          <Area 
            type='monotone' 
            dataKey='airborne' 
            stackId='1'
            stroke='#10b981' 
            fill='#10b981'
            fillOpacity={0.6}
            name='Airborne'
          />
          <Area 
            type='monotone' 
            dataKey='grounded' 
            stackId='1'
            stroke='#ef4444' 
            fill='#ef4444'
            fillOpacity={0.6}
            name='On Ground'
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className='text-gray-400 text-sm mt-2 text-center'>
        Last hour activity (5-minute intervals)
      </div>
    </div>
  )
}

export default FlightTimeline
