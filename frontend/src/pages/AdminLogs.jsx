import { useState, useEffect } from 'react'
import { 
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  CheckCircle,
  X,
  RefreshCw,
  Download,
  Eye,
  User,
  Mail,
  BarChart3
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const AdminLogs = () => {
  const [logs, setLogs] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [errorSummary, setErrorSummary] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [filters, setFilters] = useState({
    userId: '',
    email: '',
    statusCode: '',
    method: '',
    startDate: '',
    endDate: '',
    search: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    if (activeTab === 'all') {
      fetchAllLogs()
    } else if (activeTab === 'statistics') {
      fetchStatistics()
    } else if (activeTab === 'errors') {
      fetchErrorSummary()
    }
  }, [activeTab, filters, pagination.page])

  const fetchAllLogs = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString()
      })

      if (filters.userId) params.append('userId', filters.userId)
      if (filters.email) params.append('email', filters.email)
      if (filters.statusCode) params.append('statusCode', filters.statusCode)
      if (filters.method) params.append('method', filters.method)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)

      const response = await api.get(`/transactions/admin/all?${params}`)
      setLogs(response.data.data.logs)
      setPagination(prev => ({
        ...prev,
        ...response.data.data.pagination
      }))
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      setIsLoading(true)
      const response = await api.get('/transactions/statistics')
      setStatistics(response.data.data)
    } catch (error) {
      console.error('Failed to fetch statistics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchErrorSummary = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (filters.userId) params.append('userId', filters.userId)
      if (filters.email) params.append('email', filters.email)
      
      const response = await api.get(`/transactions/error-summary?${params}`)
      setErrorSummary(response.data.data)
    } catch (error) {
      console.error('Failed to fetch error summary:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (statusCode) => {
    if (statusCode >= 200 && statusCode < 300) return 'text-green-600 bg-green-100'
    if (statusCode >= 300 && statusCode < 400) return 'text-blue-600 bg-blue-100'
    if (statusCode >= 400 && statusCode < 500) return 'text-yellow-600 bg-yellow-100'
    if (statusCode >= 500) return 'text-red-600 bg-red-100'
    return 'text-gray-600 bg-gray-100'
  }

  const getStatusIcon = (statusCode) => {
    if (statusCode >= 200 && statusCode < 300) return <CheckCircle className="h-4 w-4" />
    if (statusCode >= 400) return <AlertTriangle className="h-4 w-4" />
    return <X className="h-4 w-4" />
  }

  const getMethodColor = (method) => {
    switch (method) {
      case 'GET': return 'bg-blue-100 text-blue-800'
      case 'POST': return 'bg-green-100 text-green-800'
      case 'PUT': return 'bg-yellow-100 text-yellow-800'
      case 'DELETE': return 'bg-red-100 text-red-800'
      case 'PATCH': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  const formatDuration = (duration) => {
    if (duration < 1000) return `${duration}ms`
    return `${(duration / 1000).toFixed(2)}s`
  }

  const clearFilters = () => {
    setFilters({
      userId: '',
      email: '',
      statusCode: '',
      method: '',
      startDate: '',
      endDate: '',
      search: ''
    })
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const exportLogs = async () => {
    try {
      toast.success('Export feature coming soon!')
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const tabs = [
    { id: 'all', name: 'All Logs', icon: Eye },
    { id: 'statistics', name: 'Statistics', icon: BarChart3 },
    { id: 'errors', name: 'Error Summary', icon: AlertTriangle }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Logs</h1>
          <p className="text-gray-600">Monitor system activity and transaction logs</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={exportLogs}
            className="btn btn-secondary btn-md"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          <button
            onClick={() => {
              setIsLoading(true)
              if (activeTab === 'all') fetchAllLogs()
              else if (activeTab === 'statistics') fetchStatistics()
              else if (activeTab === 'errors') fetchErrorSummary()
            }}
            className="btn btn-secondary btn-md"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      {(activeTab === 'all' || activeTab === 'errors') && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </h3>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User ID
                </label>
                <input
                  type="text"
                  placeholder="Enter user ID"
                  value={filters.userId}
                  onChange={(e) => setFilters(prev => ({ ...prev, userId: e.target.value }))}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    placeholder="Enter email"
                    value={filters.email}
                    onChange={(e) => setFilters(prev => ({ ...prev, email: e.target.value }))}
                    className="input pl-10"
                  />
                </div>
              </div>

              {activeTab === 'all' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status Code
                    </label>
                    <select
                      value={filters.statusCode}
                      onChange={(e) => setFilters(prev => ({ ...prev, statusCode: e.target.value }))}
                      className="input"
                    >
                      <option value="">All Status</option>
                      <option value="200">200 - Success</option>
                      <option value="400">400 - Bad Request</option>
                      <option value="401">401 - Unauthorized</option>
                      <option value="403">403 - Forbidden</option>
                      <option value="404">404 - Not Found</option>
                      <option value="422">422 - Validation Error</option>
                      <option value="500">500 - Server Error</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Method
                    </label>
                    <select
                      value={filters.method}
                      onChange={(e) => setFilters(prev => ({ ...prev, method: e.target.value }))}
                      className="input"
                    >
                      <option value="">All Methods</option>
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                      <option value="PATCH">PATCH</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {activeTab === 'all' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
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
            )}
          </div>
        </div>
      )}

      {/* Content based on active tab */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <>
          {activeTab === 'all' && (
            <AllLogsTab 
              logs={logs}
              pagination={pagination}
              setPagination={setPagination}
              filters={filters}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              getMethodColor={getMethodColor}
              formatDate={formatDate}
              formatDuration={formatDuration}
              clearFilters={clearFilters}
            />
          )}

          {activeTab === 'statistics' && statistics && (
            <StatisticsTab statistics={statistics} />
          )}

          {activeTab === 'errors' && errorSummary && (
            <ErrorSummaryTab errorSummary={errorSummary} />
          )}
        </>
      )}
    </div>
  )
}

// All Logs Tab Component
const AllLogsTab = ({ 
  logs, 
  pagination, 
  setPagination, 
  filters, 
  getStatusColor, 
  getStatusIcon, 
  getMethodColor, 
  formatDate, 
  formatDuration, 
  clearFilters 
}) => {
  return (
    <>
      <div className="card">
        <div className="card-content p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Endpoint
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error Message
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs
                  .filter(log => 
                    !filters.search || 
                    log.endpoint.toLowerCase().includes(filters.search.toLowerCase()) ||
                    log.email?.toLowerCase().includes(filters.search.toLowerCase()) ||
                    log.errorMessage?.toLowerCase().includes(filters.search.toLowerCase())
                  )
                  .map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8">
                          <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <User className="h-4 w-4 text-gray-600" />
                          </div>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm text-gray-900">
                            {log.email || 'Unknown'}
                          </div>
                          {log.userId && (
                            <div className="text-xs text-gray-500">
                              ID: {log.userId}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getMethodColor(log.httpMethod)}`}>
                        {log.httpMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                        {log.endpoint}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(log.statusCode)}
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(log.statusCode)}`}>
                          {log.statusCode}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.duration ? formatDuration(log.duration) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {log.errorMessage || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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

      {logs.length === 0 && (
        <div className="text-center py-12">
          <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No logs found</h3>
          <p className="text-gray-500 mb-4">
            No transaction logs match your current filters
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
  )
}

// Statistics Tab Component
const StatisticsTab = ({ statistics }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.totalRequests}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {statistics.successRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Error Rate</p>
                <p className="text-2xl font-bold text-red-600">
                  {statistics.errorRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Period</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.period}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request Methods */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Requests by Method</h3>
        </div>
        <div className="card-content">
          <div className="space-y-3">
            {statistics.requestsByMethod.map((method, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{method.httpMethod}</span>
                <span className="text-sm text-gray-900">{method._count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Endpoints */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Top Endpoints</h3>
        </div>
        <div className="card-content">
          <div className="space-y-3">
            {statistics.topEndpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center justify-between">
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  {endpoint.endpoint}
                </code>
                <span className="text-sm text-gray-900">{endpoint._count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Error Summary Tab Component
const ErrorSummaryTab = ({ errorSummary }) => {
  return (
    <div className="space-y-6">
      {/* Error Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Errors</p>
                <p className="text-2xl font-bold text-red-600">{errorSummary.totalErrors}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Period</p>
                <p className="text-2xl font-bold text-gray-900">{errorSummary.period}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unique Error Types</p>
                <p className="text-2xl font-bold text-orange-600">{errorSummary.errorSummary.length}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {errorSummary.aiInsights && (
        <div className="card border-blue-200">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <AlertTriangle className="h-5 w-5 text-blue-600 mr-2" />
              AI Error Analysis
            </h3>
          </div>
          <div className="card-content">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800">{errorSummary.aiInsights}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Summary Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Error Summary</h3>
        </div>
        <div className="card-content p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Endpoint
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Occurrence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error Messages
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {errorSummary.errorSummary.map((error, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        {error.statusCode}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                        {error.endpoint}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        {error.method}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {error.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(error.lastOccurrence).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                      <div className="space-y-1">
                        {error.errorMessages.slice(0, 2).map((message, idx) => (
                          <div key={idx} className="truncate text-xs bg-red-50 px-2 py-1 rounded">
                            {message}
                          </div>
                        ))}
                        {error.errorMessages.length > 2 && (
                          <div className="text-xs text-gray-500">
                            +{error.errorMessages.length - 2} more
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLogs
