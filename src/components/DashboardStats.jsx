import React from 'react'
import { Plane, Globe, TrendingUp, Activity } from 'lucide-react'

const StatsCard = ({ icon: Icon, label, value, sublabel, trend, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20'
  }

  return (
    <div className={`border ${colorClasses[color]} rounded-lg p-6 backdrop-blur-sm`}>
      <div className='flex items-center justify-between mb-4'>
        <Icon className='w-8 h-8' />
        {trend && (
          <span className={`text-sm ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <div className='text-3xl font-bold text-white mb-1'>{value}</div>
        <div className='text-gray-400 text-sm font-medium'>{label}</div>
        {sublabel && <div className='text-gray-500 text-xs mt-1'>{sublabel}</div>}
      </div>
    </div>
  )
}

const DashboardStats = ({ flights }) => {
  const totalFlights = flights.length
  const airborne = flights.filter(f => !f.on_ground).length
  const grounded = flights.filter(f => f.on_ground).length
  const uniqueCountries = new Set(flights.map(f => f.origin_country)).size
  const uniqueAirlines = new Set(
    flights
      .filter(f => f.callsign)
      .map(f => f.callsign.trim().substring(0, 3))
  ).size

  const avgAltitude = flights
    .filter(f => !f.on_ground && f.altitude)
    .reduce((sum, f) => sum + f.altitude, 0) / 
    (flights.filter(f => !f.on_ground && f.altitude).length || 1)

  const avgVelocity = flights
    .filter(f => f.velocity)
    .reduce((sum, f) => sum + f.velocity, 0) / 
    (flights.filter(f => f.velocity).length || 1)

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
      <StatsCard
        icon={Plane}
        label='Active Flights'
        value={totalFlights}
        sublabel={`${airborne} airborne • ${grounded} on ground`}
        color='blue'
      />
      <StatsCard
        icon={Globe}
        label='Countries'
        value={uniqueCountries}
        sublabel={`${uniqueAirlines} airlines active`}
        color='green'
      />
      <StatsCard
        icon={TrendingUp}
        label='Avg Altitude'
        value={`${Math.round(avgAltitude).toLocaleString()}m`}
        sublabel={`${Math.round(avgAltitude * 3.28084).toLocaleString()} ft`}
        color='purple'
      />
      <StatsCard
        icon={Activity}
        label='Avg Velocity'
        value={`${Math.round(avgVelocity)} m/s`}
        sublabel={`${Math.round(avgVelocity * 3.6)} km/h`}
        color='orange'
      />
    </div>
  )
}

export default DashboardStats
