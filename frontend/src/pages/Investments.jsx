import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  TrendingUp,
  Calendar,
  DollarSign,
  Eye,
  X,
  CheckCircle,
  Clock,
  AlertTriangle,
  Filter,
  Search
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const Investments = () => {
  const [investments, setInvestments] = useState([])
  const [portfolioSummary, setPortfolioSummary] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    status: '',
    search: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchInvestments()
  }, [filters, pagination.page])

  const fetchInvestments = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString()
      })

      if (filters.status) params.append('status', filters.status)

      const response = await api.get(`/investments/my-investments?${params}`)
      setInvestments(response.data.data.investments)
      setPortfolioSummary(response.data.data.portfolioSummary)
      setPagination(prev => ({
        ...prev,
        ...response.data.data.pagination
      }))
    } catch (error) {
      console.error('Failed to fetch investments:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusChange = async (investmentId, newStatus) => {
    try {
      await api.patch(`/investments/${investmentId}`, { status: newStatus })
      toast.success('Investment status updated successfully')
      fetchInvestments()
    } catch (error) {
      console.error('Failed to update investment status:', error)
      toast.error('Failed to update investment status')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'badge-success'
      case 'MATURED': return 'badge-info'
      case 'CANCELLED': return 'badge-danger'
      default: return 'badge-secondary'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle className="h-4 w-4" />
      case 'MATURED': return <TrendingUp className="h-4 w-4" />
      case 'CANCELLED': return <X className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'LOW': return 'text-green-600 bg-green-100'
      case 'MODERATE': return 'text-yellow-600 bg-yellow-100'
      case 'HIGH': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const isMature = (maturityDate) => {
    return new Date(maturityDate) <= new Date()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Investments</h1>
          <p className="text-gray-600">Track and manage your investment portfolio</p>
        </div>
        <Link
          to="/app/products"
          className="btn btn-primary btn-md"
        >
          <TrendingUp className="h-4 w-4 mr-2" />
          New Investment
        </Link>
      </div>

      {/* Portfolio Summary */}
      {portfolioSummary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Invested</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{portfolioSummary.totalInvested.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Expected Returns</p>
                  <p className="text-2xl font-bold text-green-600">
                    ₹{portfolioSummary.totalExpectedReturn.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Investments</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {portfolioSummary.totalInvestments}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Investments
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status Filter
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="input"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="MATURED">Matured</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', search: '' })}
                className="btn btn-secondary btn-md w-full"
              >
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Investments List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {investments
              .filter(investment => 
                !filters.search || 
                investment.product.name.toLowerCase().includes(filters.search.toLowerCase())
              )
              .map((investment) => (
              <div key={investment.id} className="card">
                <div className="card-content">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-primary-100 rounded-lg">
                        <TrendingUp className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{investment.product.name}</h3>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-500">
                            {investment.product.investmentType.replace('_', ' ')}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(investment.product.riskLevel)}`}>
                            {investment.product.riskLevel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          ₹{investment.amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-green-600">
                          +₹{investment.expectedReturn.toLocaleString()} expected
                        </p>
                      </div>
                      <span className={`badge ${getStatusColor(investment.status)} flex items-center space-x-1`}>
                        {getStatusIcon(investment.status)}
                        <span>{investment.status}</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-sm text-gray-500">Annual Yield</p>
                      <p className="font-medium">{investment.product.annualYield}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Invested Date</p>
                      <p className="font-medium">{formatDate(investment.investedAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Maturity Date</p>
                      <p className="font-medium">{formatDate(investment.maturityDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tenure</p>
                      <p className="font-medium">{investment.product.tenureMonths} months</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2">
                      {isMature(investment.maturityDate) && investment.status === 'ACTIVE' && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Ready for Maturity
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      {investment.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleStatusChange(investment.id, 'CANCELLED')}
                          className="btn btn-danger btn-sm"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </button>
                      )}
                      <Link
                        to={`/app/products/${investment.product.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Product
                      </Link>
                    </div>
                  </div>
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

          {investments.length === 0 && (
            <div className="text-center py-12">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No investments found</h3>
              <p className="text-gray-500 mb-4">
                Start building your investment portfolio today
              </p>
              <Link to="/app/products" className="btn btn-primary btn-md">
                <TrendingUp className="h-4 w-4 mr-2" />
                Browse Products
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Investments
