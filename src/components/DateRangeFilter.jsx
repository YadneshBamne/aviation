import React, { useState } from 'react'
import { Calendar, X } from 'lucide-react'

const DateRangeFilter = ({ startDate, endDate, onStartDateChange, onEndDateChange, onClear }) => {
  return (
    <div className='bg-gray-900 border border-gray-800 rounded-lg p-4 mb-6'>
      <div className='flex items-center justify-between mb-4'>
        <div className='flex items-center gap-2'>
          <Calendar className='w-5 h-5 text-blue-400' />
          <h3 className='text-white font-semibold'>Date Range Filter</h3>
        </div>
        {(startDate || endDate) && (
          <button
            onClick={onClear}
            className='text-gray-400 hover:text-white flex items-center gap-1 text-sm'
          >
            <X className='w-4 h-4' />
            Clear
          </button>
        )}
      </div>
      
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <div>
          <label className='text-gray-400 text-sm mb-2 block'>Start Date</label>
          <input
            type='datetime-local'
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className='w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500'
          />
        </div>
        <div>
          <label className='text-gray-400 text-sm mb-2 block'>End Date</label>
          <input
            type='datetime-local'
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            className='w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500'
          />
        </div>
      </div>

      <div className='mt-3 flex gap-2'>
        <button
          onClick={() => {
            const now = new Date()
            const lastHour = new Date(now.getTime() - 60 * 60 * 1000)
            onStartDateChange(lastHour.toISOString().slice(0, 16))
            onEndDateChange(now.toISOString().slice(0, 16))
          }}
          className='px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded'
        >
          Last Hour
        </button>
        <button
          onClick={() => {
            const now = new Date()
            const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)
            onStartDateChange(last24h.toISOString().slice(0, 16))
            onEndDateChange(now.toISOString().slice(0, 16))
          }}
          className='px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded'
        >
          Last 24 Hours
        </button>
        <button
          onClick={() => {
            const now = new Date()
            const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            onStartDateChange(last7d.toISOString().slice(0, 16))
            onEndDateChange(now.toISOString().slice(0, 16))
          }}
          className='px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded'
        >
          Last 7 Days
        </button>
      </div>
    </div>
  )
}

export default DateRangeFilter
