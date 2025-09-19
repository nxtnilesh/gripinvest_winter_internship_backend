import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  TrendingUp,
  PieChart,
  BarChart3,
  Target,
  AlertCircle,
  RefreshCw,
  Calendar,
  DollarSign
} from 'lucide-react'
import api from '../services/api'

const Portfolio = () => {
  const [portfolioData, setPortfolioData] = useState(null)
  const [performanceData, setPerformanceData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('6')

  useEffect(() => {
    fetchPortfolioData()
    fetchPerformanceData()
  }, [selectedPeriod])

  const fetchPortfolioData = async () => {
    try {
      const response = await api.get('/investments/portfolio/insights')
      setPortfolioData(response.data.data)
    } catch (error) {
      console.error('Failed to fetch portfolio data:', error)
    }
  }

  const fetchPerformanceData = async () => {
    try {
      const response = await api.get(`/investments/portfolio/performance?period=${selectedPeriod}`)
      setPerformanceData(response.data.data)
    } catch (error) {
      console.error('Failed to fetch performance data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'LOW': return '#10B981'
      case 'MODERATE': return '#F59E0B'
      case 'HIGH': return '#EF4444'
      default: return '#6B7280'
    }
  }

  const getTypeColor = (type) => {
    const colors = {
      'FIXED_DEPOSIT': '#3B82F6',
      'MUTUAL_FUND': '#8B5CF6',
      'STOCKS': '#F59E0B',
      'BONDS': '#10B981'
    }
    return colors[type] || '#6B7280'
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Analytics</h1>
          <p className="text-gray-600">Comprehensive view of your investment portfolio performance</p>
        </div>
        <button
          onClick={() => {
            setIsLoading(true)
            fetchPortfolioData()
            fetchPerformanceData()
          }}
          className="btn btn-secondary btn-md"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <>
          {/* Portfolio Metrics */}
          {portfolioData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="card-content">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Invested</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(portfolioData.portfolioMetrics.totalInvested)}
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
                        {formatCurrency(portfolioData.portfolioMetrics.totalExpectedReturn)}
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
                        {portfolioData.portfolioMetrics.totalInvestments}
                      </p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Target className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-content">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Average Return</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatPercentage(portfolioData.portfolioMetrics.averageReturn)}
                      </p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <BarChart3 className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Insights */}
          {portfolioData?.aiInsights && (
            <div className="card border-blue-200">
              <div className="card-header">
                <h3 className="card-title flex items-center">
                  <AlertCircle className="h-5 w-5 text-blue-600 mr-2" />
                  AI Portfolio Insights
                </h3>
              </div>
              <div className="card-content">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800">{portfolioData.aiInsights}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Distribution */}
            {portfolioData?.riskDistribution && (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title flex items-center">
                    <PieChart className="h-5 w-5 mr-2" />
                    Risk Distribution
                  </h3>
                </div>
                <div className="card-content">
                  <div className="space-y-4">
                    {Object.entries(portfolioData.riskDistribution).map(([risk, amount]) => (
                      <div key={risk} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: getRiskColor(risk) }}
                          ></div>
                          <span className="text-sm font-medium text-gray-700">
                            {risk} Risk
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(amount)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatPercentage((amount / portfolioData.portfolioMetrics.totalInvested) * 100)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Investment Type Distribution */}
            {portfolioData?.typeDistribution && (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Investment Type Distribution
                  </h3>
                </div>
                <div className="card-content">
                  <div className="space-y-4">
                    {Object.entries(portfolioData.typeDistribution).map(([type, amount]) => (
                      <div key={type} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: getTypeColor(type) }}
                          ></div>
                          <span className="text-sm font-medium text-gray-700">
                            {type.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(amount)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatPercentage((amount / portfolioData.portfolioMetrics.totalInvested) * 100)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Performance Chart */}
          {performanceData && (
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h3 className="card-title flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Portfolio Performance
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Period:</span>
                    <select
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      className="input input-sm"
                    >
                      <option value="3">3 Months</option>
                      <option value="6">6 Months</option>
                      <option value="12">12 Months</option>
                      <option value="24">24 Months</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="card-content">
                {performanceData.performanceData.length > 0 ? (
                  <div className="space-y-4">
                    {/* Performance Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Total Invested</p>
                        <p className="text-xl font-bold text-gray-900">
                          {formatCurrency(
                            performanceData.performanceData[performanceData.performanceData.length - 1]?.cumulativeInvested || 0
                          )}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Expected Returns</p>
                        <p className="text-xl font-bold text-green-600">
                          {formatCurrency(
                            performanceData.performanceData[performanceData.performanceData.length - 1]?.cumulativeReturn || 0
                          )}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Return Rate</p>
                        <p className="text-xl font-bold text-blue-600">
                          {formatPercentage(
                            performanceData.performanceData[performanceData.performanceData.length - 1]?.returnPercentage || 0
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Monthly Performance Table */}
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Month
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Invested
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Expected Return
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Cumulative Invested
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Cumulative Return
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {performanceData.performanceData.map((data, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {new Date(data.month + '-01').toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  year: 'numeric' 
                                })}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(data.invested)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                                {formatCurrency(data.expectedReturn)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {formatCurrency(data.cumulativeInvested)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                {formatCurrency(data.cumulativeReturn)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Performance Data</h3>
                    <p className="text-gray-500 mb-4">
                      Start investing to see your portfolio performance over time
                    </p>
                    <Link to="/app/products" className="btn btn-primary btn-md">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Start Investing
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Portfolio
