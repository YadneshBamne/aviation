import React, { useState } from 'react'
import DashboardStats from './DashboardStats'
import AirlineCharts from './AirlineCharts'
import GeographicCharts from './GeographicCharts'
import FlightTimeline from './FlightTimeline'
import FlightTable from './FlightTable'
import DateRangeFilter from './DateRangeFilter'
import Pagination from './Pagination'
import FlightMap from './FlightMap'
import { BarChart3, Globe, Table as TableIcon, RefreshCw, Filter, Map } from 'lucide-react'

const Dashboard = ({ 
  flights, 
  totalCount,
  loading, 
  onRefresh,
  currentPage,
  itemsPerPage,
  onPageChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClearFilters
}) => {
  const [activeView, setActiveView] = useState('analytics')
  const [showFilters, setShowFilters] = useState(false)

  const lastUpdate = flights.length > 0 
    ? new Date(Math.max(...flights.map(f => new Date(f.snapshot_time)))).toLocaleString()
    : 'No data'

  return (
    <div className='min-h-screen bg-linear-to-br from-gray-900 via-black to-gray-900'>
      {/* Header */}
      <div className='border-b border-gray-800 bg-black/50 backdrop-blur-sm sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='bg-blue-500 p-2 rounded-lg'>
                <Globe className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-white text-2xl font-bold'>Aviation Dashboard</h1>
                <p className='text-gray-400 text-sm'>Real-time flight tracking & analytics</p>
              </div>
            </div>
            
            <div className='flex items-center gap-4'>
              <div className='text-right'>
                <div className='text-gray-400 text-xs'>Total Flights</div>
                <div className='text-white text-sm font-medium'>{totalCount.toLocaleString()}</div>
              </div>
              <div className='text-right'>
                <div className='text-gray-400 text-xs'>Last Updated</div>
                <div className='text-white text-sm font-medium'>{lastUpdate}</div>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                  showFilters || startDate || endDate
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Filter className='w-4 h-4' />
                Filters
                {(startDate || endDate) && (
                  <span className='bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full'>
                    Active
                  </span>
                )}
              </button>
              <button
                onClick={onRefresh}
                disabled={loading}
                className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors'
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* View Tabs */}
          <div className='flex gap-2 mt-4'>
            <button
              onClick={() => setActiveView('analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeView === 'analytics'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <BarChart3 className='w-4 h-4' />
              Analytics
            </button>
            <button
              onClick={() => setActiveView('map')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeView === 'map'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <Map className='w-4 h-4' />
              Live Map
            </button>
            <button
              onClick={() => setActiveView('geographic')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeView === 'geographic'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <Globe className='w-4 h-4' />
              Geographic
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeView === 'table'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <TableIcon className='w-4 h-4' />
              Data Table
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-6 py-8'>
        {/* Date Range Filter */}
        {showFilters && (
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={onStartDateChange}
            onEndDateChange={onEndDateChange}
            onClear={onClearFilters}
          />
        )}

        {/* Pagination - Top */}
        {!loading && totalCount > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={onPageChange}
          />
        )}

        {loading && flights.length === 0 ? (
          <div className='flex items-center justify-center h-96'>
            <div className='text-center'>
              <RefreshCw className='w-12 h-12 text-blue-500 animate-spin mx-auto mb-4' />
              <div className='text-white text-xl'>Loading flight data...</div>
            </div>
          </div>
        ) : flights.length === 0 ? (
          <div className='flex items-center justify-center h-96'>
            <div className='text-center'>
              <Globe className='w-12 h-12 text-gray-600 mx-auto mb-4' />
              <div className='text-white text-xl mb-2'>No flight data available</div>
              <div className='text-gray-400'>Waiting for data from Supabase...</div>
            </div>
          </div>
        ) : (
          <>
            {/* Map View - Full Screen */}
            {activeView === 'map' ? (
              <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 5 }}>
                <FlightMap flights={flights} />
              </div>
            ) : (
              <>
                {/* Stats - Always visible */}
                <DashboardStats flights={flights} />

                {/* Conditional Views */}
                {activeView === 'analytics' && (
                  <>
                    <FlightTimeline flights={flights} />
                    <AirlineCharts flights={flights} />
                  </>
                )}

                {activeView === 'geographic' && (
                  <GeographicCharts flights={flights} />
                )}

                {activeView === 'table' && (
                  <FlightTable flights={flights} />
                )}

                {/* Pagination - Bottom */}
                <div className='mt-8'>
                  <Pagination
                    currentPage={currentPage}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                    onPageChange={onPageChange}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className='border-t border-gray-800 bg-black/50 mt-12'>
        <div className='max-w-7xl mx-auto px-6 py-6'>
          <div className='text-center text-gray-500 text-sm'>
            <p>Data powered by OpenSky Network & Supabase</p>
            <p className='mt-1'>
              Real-time updates via Airflow automation • {flights.length} flights on this page • {totalCount.toLocaleString()} total
            </p>
            {(startDate || endDate) && (
              <p className='mt-1 text-blue-400'>
                📅 Filtered by date range
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
