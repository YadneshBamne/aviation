import React from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 7

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Always show first page
      pages.push(1)

      if (currentPage > 3) {
        pages.push('...')
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (currentPage < totalPages - 2) {
        pages.push('...')
      }

      // Always show last page
      pages.push(totalPages)
    }

    return pages
  }

  return (
    <div className='bg-gray-900 border border-gray-800 rounded-lg p-4'>
      <div className='flex items-center justify-between'>
        {/* Info */}
        <div className='text-gray-400 text-sm'>
          Showing <span className='text-white font-medium'>{startItem}</span> to{' '}
          <span className='text-white font-medium'>{endItem}</span> of{' '}
          <span className='text-white font-medium'>{totalItems.toLocaleString()}</span> flights
        </div>

        {/* Page Controls */}
        <div className='flex items-center gap-2'>
          {/* First Page */}
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className='p-2 rounded bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            title='First page'
          >
            <ChevronsLeft className='w-4 h-4' />
          </button>

          {/* Previous */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className='p-2 rounded bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            title='Previous page'
          >
            <ChevronLeft className='w-4 h-4' />
          </button>

          {/* Page Numbers */}
          <div className='flex gap-1'>
            {getPageNumbers().map((page, index) => (
              page === '...' ? (
                <span key={`ellipsis-${index}`} className='px-3 py-2 text-gray-500'>
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {page}
                </button>
              )
            ))}
          </div>

          {/* Next */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className='p-2 rounded bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            title='Next page'
          >
            <ChevronRight className='w-4 h-4' />
          </button>

          {/* Last Page */}
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className='p-2 rounded bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            title='Last page'
          >
            <ChevronsRight className='w-4 h-4' />
          </button>
        </div>

        {/* Items per page */}
        <div className='text-gray-400 text-sm'>
          Page <span className='text-white font-medium'>{currentPage}</span> of{' '}
          <span className='text-white font-medium'>{totalPages}</span>
        </div>
      </div>
    </div>
  )
}

export default Pagination
