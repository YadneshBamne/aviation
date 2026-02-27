import React, { useState } from 'react'
import DashboardStats from './DashboardStats'
import FlightInsights from './FlightInsights'
import GeographicCharts from './GeographicCharts'
import FlightTable from './FlightTable'
import DateRangeFilter from './DateRangeFilter'
import Pagination from './Pagination'
import FlightMap from './FlightMap'
import { Lightbulb, Globe, Table as TableIcon, RefreshCw, Filter, Map, BarChart3 } from 'lucide-react'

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
  const [activeView, setActiveView] = useState('insights')
  const [showFilters, setShowFilters] = useState(false)

  const lastUpdate = flights.length > 0 
    ? new Date(Math.max(...flights.map(f => new Date(f.snapshot_time)))).toLocaleString()
    : 'No data'

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a' }}>
      {/* Header */}
      <div style={{
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        background: '#111111',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div className='max-w-7xl mx-auto px-4 py-2'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <div style={{
                background: 'rgba(59,130,246,0.15)',
                border: '1px solid rgba(59,130,246,0.3)',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Globe className='w-4 h-4' style={{ color: '#3b82f6' }} />
              </div>
              <div>
                <h1 style={{ color: '#f1f1f1', fontSize: '16px', fontWeight: '700', margin: 0, letterSpacing: '-0.02em' }}>Aviation Dashboard</h1>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', margin: 0 }}>Real-time tracking & insights</p>
              </div>
            </div>
            
            <div className='flex items-center gap-2'>
              <div className='text-right hidden sm:block'>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Total</div>
                <div style={{ color: '#e5e5e5', fontSize: '13px', fontWeight: '600' }}>{totalCount.toLocaleString()}</div>
              </div>
              <div className='text-right hidden md:block'>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Updated</div>
                <div style={{ color: '#e5e5e5', fontSize: '11px', fontWeight: '500' }}>{lastUpdate.split(',')[1] || lastUpdate}</div>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: showFilters || startDate || endDate ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.08)',
                  background: showFilters || startDate || endDate ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.04)',
                  color: showFilters || startDate || endDate ? '#3b82f6' : 'rgba(255,255,255,0.5)',
                  fontSize: '12px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <Filter className='w-3.5 h-3.5' />
                <span className='hidden sm:inline'>Filters</span>
                {(startDate || endDate) && (
                  <span style={{
                    background: '#3b82f6',
                    color: 'white',
                    fontSize: '9px',
                    fontWeight: '700',
                    padding: '2px 6px',
                    borderRadius: '999px',
                  }}>
                    On
                  </span>
                )}
              </button>
              <button
                onClick={onRefresh}
                disabled={loading}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(59,130,246,0.3)',
                  background: 'rgba(59,130,246,0.15)',
                  color: '#3b82f6',
                  fontSize: '12px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.5 : 1,
                  transition: 'all 0.15s',
                }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span className='hidden sm:inline'>Refresh</span>
              </button>
            </div>
          </div>

          {/* View Tabs */}
          <div className='flex gap-1.5 mt-2 overflow-x-auto pb-1'>
            <button
              onClick={() => setActiveView('insights')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: activeView === 'insights' ? '1px solid rgba(251,191,36,0.3)' : '1px solid rgba(255,255,255,0.06)',
                background: activeView === 'insights' ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.03)',
                color: activeView === 'insights' ? '#fbbf24' : 'rgba(255,255,255,0.5)',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              <Lightbulb className='w-3.5 h-3.5' />
              Insights
            </button>
            <button
              onClick={() => setActiveView('map')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: activeView === 'map' ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.06)',
                background: activeView === 'map' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                color: activeView === 'map' ? '#3b82f6' : 'rgba(255,255,255,0.5)',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              <Map className='w-3.5 h-3.5' />
              Live Map
            </button>
            <button
              onClick={() => setActiveView('geographic')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: activeView === 'geographic' ? '1px solid rgba(139,92,246,0.3)' : '1px solid rgba(255,255,255,0.06)',
                background: activeView === 'geographic' ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                color: activeView === 'geographic' ? '#8b5cf6' : 'rgba(255,255,255,0.5)',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              <Globe className='w-3.5 h-3.5' />
              Geographic
            </button>
            <button
              onClick={() => setActiveView('table')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: activeView === 'table' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.06)',
                background: activeView === 'table' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)',
                color: activeView === 'table' ? '#10b981' : 'rgba(255,255,255,0.5)',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              <TableIcon className='w-3.5 h-3.5' />
              Data Table
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 py-6' style={{ paddingBottom: '64px' }}>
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
                {/* Conditional Views */}
                {activeView === 'insights' && (
                  <FlightInsights flights={flights} />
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
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.07)',
        background: '#111111',
        marginTop: '48px',
      }}>
        <div className='max-w-7xl mx-auto px-4 py-4'>
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
            <p style={{ margin: 0 }}>Data powered by OpenSky Network & Supabase</p>
            <p style={{ margin: '4px 0 0' }}>
              Real-time updates via Airflow • {flights.length} flights on page • {totalCount.toLocaleString()} total
            </p>
            {(startDate || endDate) && (
              <p style={{ margin: '4px 0 0', color: '#3b82f6' }}>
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
