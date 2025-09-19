import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Search, 
  Filter, 
  TrendingUp, 
  Shield, 
  Clock, 
  DollarSign,
  Eye,
  Star,
  ArrowUpDown
} from 'lucide-react'
import api from '../services/api'

const Products = () => {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    riskLevel: '',
    minYield: '',
    maxYield: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchProducts()
  }, [filters, pagination.page])

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      })

      if (filters.search) params.append('search', filters.search)
      if (filters.type) params.append('type', filters.type)
      if (filters.riskLevel) params.append('riskLevel', filters.riskLevel)
      if (filters.minYield) params.append('minYield', filters.minYield)
      if (filters.maxYield) params.append('maxYield', filters.maxYield)

      const response = await api.get(`/products?${params}`)
      setProducts(response.data.data.products)
      setPagination(prev => ({
        ...prev,
        ...response.data.data.pagination
      }))
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      type: '',
      riskLevel: '',
      minYield: '',
      maxYield: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    })
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'LOW': return 'badge-success'
      case 'MODERATE': return 'badge-warning'
      case 'HIGH': return 'badge-danger'
      default: return 'badge-secondary'
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'FIXED_DEPOSIT': return <Shield className="h-5 w-5" />
      case 'MUTUAL_FUND': return <TrendingUp className="h-5 w-5" />
      case 'STOCKS': return <ArrowUpDown className="h-5 w-5" />
      default: return <DollarSign className="h-5 w-5" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investment Products</h1>
          <p className="text-gray-600">Discover and invest in our curated selection of investment products</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Products
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>

            {/* Investment Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Investment Type
              </label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input"
              >
                <option value="">All Types</option>
                <option value="FIXED_DEPOSIT">Fixed Deposit</option>
                <option value="MUTUAL_FUND">Mutual Fund</option>
                <option value="STOCKS">Stocks</option>
                <option value="BONDS">Bonds</option>
              </select>
            </div>

            {/* Risk Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Risk Level
              </label>
              <select
                value={filters.riskLevel}
                onChange={(e) => handleFilterChange('riskLevel', e.target.value)}
                className="input"
              >
                <option value="">All Risk Levels</option>
                <option value="LOW">Low Risk</option>
                <option value="MODERATE">Moderate Risk</option>
                <option value="HIGH">High Risk</option>
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-')
                  handleFilterChange('sortBy', sortBy)
                  handleFilterChange('sortOrder', sortOrder)
                }}
                className="input"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="annualYield-desc">Highest Yield</option>
                <option value="annualYield-asc">Lowest Yield</option>
                <option value="minInvestment-asc">Lowest Min Investment</option>
                <option value="minInvestment-desc">Highest Min Investment</option>
              </select>
            </div>
          </div>

          {/* Yield Range */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Yield (%)
              </label>
              <input
                type="number"
                placeholder="0"
                value={filters.minYield}
                onChange={(e) => handleFilterChange('minYield', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Yield (%)
              </label>
              <input
                type="number"
                placeholder="50"
                value={filters.maxYield}
                onChange={(e) => handleFilterChange('maxYield', e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="btn btn-secondary btn-md w-full"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="card hover:shadow-lg transition-shadow">
                <div className="card-content">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        {getTypeIcon(product.investmentType)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{product.name}</h3>
                        <p className="text-sm text-gray-500">{product.investmentType.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <span className={`badge ${getRiskColor(product.riskLevel)}`}>
                      {product.riskLevel}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Annual Yield</span>
                      <span className="font-semibold text-green-600">{product.annualYield}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Tenure</span>
                      <span className="font-medium">{product.tenureMonths} months</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Min Investment</span>
                      <span className="font-medium">₹{product.minInvestment.toLocaleString()}</span>
                    </div>
                    {product.maxInvestment && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Max Investment</span>
                        <span className="font-medium">₹{product.maxInvestment.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {product.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  <Link
                    to={`/app/products/${product.id}`}
                    className="btn btn-primary btn-md w-full"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center space-x-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="btn btn-secondary btn-sm"
              >
                Previous
              </button>
              
              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="btn btn-secondary btn-sm"
              >
                Next
              </button>
            </div>
          )}

          {products.length === 0 && (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your filters or search criteria
              </p>
              <button
                onClick={clearFilters}
                className="btn btn-primary btn-md"
              >
                Clear Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Products
