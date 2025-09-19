import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { 
  ArrowLeft,
  TrendingUp, 
  Shield, 
  Clock, 
  DollarSign,
  Calendar,
  Info,
  CheckCircle,
  AlertTriangle,
  Star
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useAuthStore } from '../stores/authStore'

const ProductDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInvesting, setIsInvesting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm()

  const investmentAmount = watch('amount')

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    try {
      setIsLoading(true)
      const response = await api.get(`/products/${id}`)
      setProduct(response.data.data.product)
    } catch (error) {
      console.error('Failed to fetch product:', error)
      toast.error('Failed to load product details')
      navigate('/app/products')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      setIsInvesting(true)
      const response = await api.post('/investments', {
        productId: id,
        amount: parseFloat(data.amount)
      })
      
      toast.success('Investment created successfully, and a transaction confirmation email has been sent.')
      navigate('/app/investments')
    } catch (error) {
      console.error('Investment failed:', error)
    } finally {
      setIsInvesting(false)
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

  const getTypeIcon = (type) => {
    switch (type) {
      case 'FIXED_DEPOSIT': return <Shield className="h-6 w-6" />
      case 'MUTUAL_FUND': return <TrendingUp className="h-6 w-6" />
      case 'STOCKS': return <Star className="h-6 w-6" />
      default: return <DollarSign className="h-6 w-6" />
    }
  }

  const calculateExpectedReturn = (amount) => {
    if (!product || !amount) return 0
    return (amount * product.annualYield / 100 * product.tenureMonths / 12)
  }

  const calculateMaturityDate = () => {
    if (!product) return null
    const date = new Date()
    date.setMonth(date.getMonth() + product.tenureMonths)
    return date.toLocaleDateString()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Product not found</h3>
        <p className="text-gray-500 mb-4">The product you're looking for doesn't exist.</p>
        <Link to="/app/products" className="btn btn-primary btn-md">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/app/products"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-gray-600">Investment Product Details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Product Overview */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    {getTypeIcon(product.investmentType)}
                  </div>
                  <div>
                    <h2 className="card-title">{product.name}</h2>
                    <p className="text-gray-600">{product.investmentType.replace('_', ' ')}</p>
                  </div>
                </div>
                <span className={`badge ${getRiskColor(product.riskLevel)}`}>
                  {product.riskLevel} Risk
                </span>
              </div>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Annual Yield</span>
                    <span className="text-2xl font-bold text-green-600">{product.annualYield}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Investment Tenure</span>
                    <span className="font-medium">{product.tenureMonths} months</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Minimum Investment</span>
                    <span className="font-medium">₹{product.minInvestment.toLocaleString()}</span>
                  </div>
                  {product.maxInvestment && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Maximum Investment</span>
                      <span className="font-medium">₹{product.maxInvestment.toLocaleString()}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Expected Maturity</span>
                    <span className="font-medium">{calculateMaturityDate()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Product Type</span>
                    <span className="font-medium">{product.investmentType.replace('_', ' ')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Risk Level</span>
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${getRiskColor(product.riskLevel)}`}>
                      {product.riskLevel}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Product Description</h3>
              </div>
              <div className="card-content">
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>
            </div>
          )}

          {/* Key Features */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Key Features</h3>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Competitive returns</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Flexible tenure</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Secure investment</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">Regular monitoring</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Investment Form */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Make Investment</h3>
            </div>
            <div className="card-content">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                    Investment Amount (₹)
                  </label>
                  <input
                    {...register('amount', {
                      required: 'Investment amount is required',
                      min: {
                        value: product.minInvestment,
                        message: `Minimum investment is ₹${product.minInvestment.toLocaleString()}`
                      },
                      max: {
                        value: product.maxInvestment || Infinity,
                        message: product.maxInvestment 
                          ? `Maximum investment is ₹${product.maxInvestment.toLocaleString()}`
                          : 'Please enter a valid amount'
                      }
                    })}
                    type="number"
                    placeholder="Enter amount"
                    className="input"
                  />
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
                  )}
                </div>

                {/* Investment Summary */}
                {investmentAmount && investmentAmount >= product.minInvestment && (
                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <h4 className="font-medium text-gray-900">Investment Summary</h4>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Investment Amount:</span>
                      <span className="font-medium">₹{parseFloat(investmentAmount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expected Return:</span>
                      <span className="font-medium text-green-600">
                        ₹{calculateExpectedReturn(investmentAmount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Value:</span>
                      <span className="font-medium">
                        ₹{(parseFloat(investmentAmount) + calculateExpectedReturn(investmentAmount)).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Maturity Date:</span>
                      <span className="font-medium">{calculateMaturityDate()}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isInvesting}
                  className="btn btn-primary btn-md w-full"
                >
                  {isInvesting ? (
                    <div className="loading-spinner mr-2"></div>
                  ) : (
                    <DollarSign className="h-4 w-4 mr-2" />
                  )}
                  {isInvesting ? 'Processing...' : 'Invest Now'}
                </button>
              </form>
            </div>
          </div>

          {/* Risk Warning */}
          <div className="card border-orange-200">
            <div className="card-content">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-orange-900">Investment Warning</h4>
                  <p className="text-sm text-orange-700 mt-1">
                    All investments carry risk. Please read the terms and conditions carefully 
                    before making any investment decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
