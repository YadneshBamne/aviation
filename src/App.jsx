import React, { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Dashboard from './components/Dashboard'

const App = () => {
  const [flights, setFlights] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(100) // Fetch 100 items at a time
  
  // Date filter state
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    fetchFlights()
    
    // Set up real-time subscription for new flight data
    const subscription = supabase
      .channel('flights-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'flights' },
        () => {
          fetchFlights()
        }
      )
      .subscribe()

    // Auto-refresh every 30 seconds (only if on first page and no filters)
    const refreshInterval = setInterval(() => {
      if (currentPage === 1 && !startDate && !endDate) {
        fetchFlights()
      }
    }, 30000)

    return () => {
      subscription.unsubscribe()
      clearInterval(refreshInterval)
    }
  }, [currentPage, startDate, endDate])

  const fetchFlights = async () => {
    try {
      setLoading(true)
      
      // Build query with pagination
      let query = supabase
        .from('flights')
        .select('*', { count: 'exact' })
        .order('snapshot_time', { ascending: false })
      
      // Apply date filters if set
      if (startDate) {
        query = query.gte('snapshot_time', new Date(startDate).toISOString())
      }
      if (endDate) {
        query = query.lte('snapshot_time', new Date(endDate).toISOString())
      }
      
      // Apply pagination
      const from = (currentPage - 1) * itemsPerPage
      const to = from + itemsPerPage - 1
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) throw error
      setFlights(data || [])
      setTotalCount(count || 0)
      setError(null)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching flights:', err)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleStartDateChange = (date) => {
    setStartDate(date)
    setCurrentPage(1) // Reset to first page when filtering
  }

  const handleEndDateChange = (date) => {
    setEndDate(date)
    setCurrentPage(1) // Reset to first page when filtering
  }

  const handleClearFilters = () => {
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  if (error) {
    return (
      <div className='bg-black w-full min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='text-red-500 text-xl mb-4'>Error: {error}</div>
          <button
            onClick={fetchFlights}
            className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg'
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <Dashboard 
      flights={flights}
      totalCount={totalCount}
      loading={loading}
      onRefresh={fetchFlights}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={handlePageChange}
      startDate={startDate}
      endDate={endDate}
      onStartDateChange={handleStartDateChange}
      onEndDateChange={handleEndDateChange}
      onClearFilters={handleClearFilters}
    />
  )
}

export default App
