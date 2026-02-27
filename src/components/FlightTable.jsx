import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const FlightTable = ({ flights }) => {
  const [sortField, setSortField] = useState('snapshot_time')
  const [sortDirection, setSortDirection] = useState('desc')

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const sortedFlights = [...flights].sort((a, b) => {
    let aVal = a[sortField]
    let bVal = b[sortField]

    if (sortField === 'snapshot_time') {
      aVal = new Date(aVal).getTime()
      bVal = new Date(bVal).getTime()
    }

    if (aVal === null || aVal === undefined) return 1
    if (bVal === null || bVal === undefined) return -1

    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className='w-4 h-4 opacity-30' />
    return sortDirection === 'asc' ? 
      <ChevronUp className='w-4 h-4' /> : 
      <ChevronDown className='w-4 h-4' />
  }

  return (
    <div className='bg-gray-900 border border-gray-800 rounded-lg p-6'>
      <div className='flex justify-between items-center mb-4'>
        <h3 className='text-white text-xl font-bold'>Flight Details</h3>
        <div className='text-gray-400 text-sm'>
          Showing {sortedFlights.length} flights (click headers to sort)
        </div>
      </div>

      <div className='overflow-x-auto'>
        <table className='min-w-full'>
          <thead className='bg-gray-800 text-white'>
            <tr>
              <th 
                className='px-4 py-3 text-left cursor-pointer hover:bg-gray-700'
                onClick={() => handleSort('callsign')}
              >
                <div className='flex items-center gap-2'>
                  Callsign
                  <SortIcon field='callsign' />
                </div>
              </th>
              <th className='px-4 py-3 text-left'>ICAO24</th>
              <th 
                className='px-4 py-3 text-left cursor-pointer hover:bg-gray-700'
                onClick={() => handleSort('origin_country')}
              >
                <div className='flex items-center gap-2'>
                  Country
                  <SortIcon field='origin_country' />
                </div>
              </th>
              <th className='px-4 py-3 text-right'>Lat</th>
              <th className='px-4 py-3 text-right'>Lon</th>
              <th 
                className='px-4 py-3 text-right cursor-pointer hover:bg-gray-700'
                onClick={() => handleSort('altitude')}
              >
                <div className='flex items-center justify-end gap-2'>
                  Altitude
                  <SortIcon field='altitude' />
                </div>
              </th>
              <th 
                className='px-4 py-3 text-right cursor-pointer hover:bg-gray-700'
                onClick={() => handleSort('velocity')}
              >
                <div className='flex items-center justify-end gap-2'>
                  Speed
                  <SortIcon field='velocity' />
                </div>
              </th>
              <th className='px-4 py-3 text-center'>Status</th>
              <th 
                className='px-4 py-3 text-left cursor-pointer hover:bg-gray-700'
                onClick={() => handleSort('snapshot_time')}
              >
                <div className='flex items-center gap-2'>
                  Time
                  <SortIcon field='snapshot_time' />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className='text-gray-300'>
            {sortedFlights.map((flight, index) => (
              <tr 
                key={`${flight.icao24}-${flight.snapshot_time}-${index}`}
                className='border-b border-gray-800 hover:bg-gray-800/50 transition-colors'
              >
                <td className='px-4 py-3 font-medium'>{flight.callsign || 'N/A'}</td>
                <td className='px-4 py-3 font-mono text-sm text-gray-400'>{flight.icao24}</td>
                <td className='px-4 py-3'>{flight.origin_country}</td>
                <td className='px-4 py-3 text-right text-sm'>{flight.latitude?.toFixed(2)}</td>
                <td className='px-4 py-3 text-right text-sm'>{flight.longitude?.toFixed(2)}</td>
                <td className='px-4 py-3 text-right'>
                  {flight.altitude ? (
                    <div>
                      <div className='text-white'>{Math.round(flight.altitude)}m</div>
                      <div className='text-xs text-gray-500'>{Math.round(flight.altitude * 3.28084)}ft</div>
                    </div>
                  ) : 'N/A'}
                </td>
                <td className='px-4 py-3 text-right'>
                  {flight.velocity ? (
                    <div>
                      <div className='text-white'>{flight.velocity.toFixed(0)} m/s</div>
                      <div className='text-xs text-gray-500'>{Math.round(flight.velocity * 3.6)} km/h</div>
                    </div>
                  ) : 'N/A'}
                </td>
                <td className='px-4 py-3 text-center'>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    flight.on_ground 
                      ? 'bg-red-900/50 text-red-200 border border-red-700' 
                      : 'bg-green-900/50 text-green-200 border border-green-700'
                  }`}>
                    {flight.on_ground ? '🛬 Ground' : '✈️ Airborne'}
                  </span>
                </td>
                <td className='px-4 py-3 text-sm'>
                  {new Date(flight.snapshot_time).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default FlightTable
