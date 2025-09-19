import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  Wallet,
  Package,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Plus,
} from "lucide-react";
import api from "../services/api";
import { useAuthStore } from "../stores/authStore";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css"; 

const Dashboard = () => {
  const { user } = useAuthStore();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [portfolioResponse, investmentsResponse, productsResponse] =
        await Promise.all([
          api.get("/investments/portfolio/insights"),
          api.get("/investments/my-investments?limit=5"),
          api.get("/products?limit=6"),
        ]);

      setDashboardData({
        portfolio: portfolioResponse.data.data,
        recentInvestments: investmentsResponse.data.data.investments,
        recommendedProducts: productsResponse.data.data.products,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const stats = [
    {
      name: "Total Invested",
      value: `₹${
        dashboardData?.portfolio?.portfolioMetrics?.totalInvested?.toLocaleString() ||
        0
      }`,
      change: "+12.5%",
      changeType: "positive",
      icon: Wallet,
    },
    {
      name: "Expected Returns",
      value: `₹${
        dashboardData?.portfolio?.portfolioMetrics?.totalExpectedReturn?.toLocaleString() ||
        0
      }`,
      change: "+8.2%",
      changeType: "positive",
      icon: TrendingUp,
    },
    {
      name: "Active Investments",
      value: dashboardData?.portfolio?.portfolioMetrics?.totalInvestments || 0,
      change: "+2",
      changeType: "positive",
      icon: Package,
    },
    {
      name: "Average Return",
      value: `${
        dashboardData?.portfolio?.portfolioMetrics?.averageReturn?.toFixed(1) ||
        0
      }%`,
      change: "+1.2%",
      changeType: "positive",
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden glass-card p-8 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-3 animate-fade-in-up">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="text-white/90 text-lg">
            Here's an overview of your investment portfolio and recent activity.
          </p>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="dashboard-card group"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 group-hover:scale-105 transition-transform duration-200">
                    {stat.value}
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-200">
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                {stat.changeType === "positive" ? (
                  <ArrowUpRight className="h-4 w-4 text-green-500" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-red-500" />
                )}
                <span
                  className={`ml-1 text-sm font-medium ${
                    stat.changeType === "positive"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {stat.change}
                </span>
                <span className="ml-1 text-sm text-gray-500">
                  from last month
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Investments */}
        <div className="dashboard-card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Recent Investments</h3>
              <Link
                to="/app/investments"
                className="text-sm text-primary-600 hover:text-primary-500 flex items-center transition-colors duration-200"
              >
                View all
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="card-content">
            {dashboardData?.recentInvestments?.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.recentInvestments.map((investment) => (
                  <div
                    key={investment.id}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl hover:shadow-md transition-all duration-200 border border-gray-100"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Package className="h-4 w-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {investment.product.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {investment.product.investmentType} •{" "}
                          {investment.product.riskLevel} Risk
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        ₹{investment.amount.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600 font-medium">
                        {investment.product.annualYield}% yield
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="p-4 bg-gradient-to-r from-primary-100 to-primary-200 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Wallet className="h-8 w-8 text-primary-600" />
                </div>
                <p className="text-gray-500 mb-6">No investments yet</p>
                <Link to="/app/products" className="btn btn-primary btn-md">
                  <Plus className="h-4 w-4 mr-2" />
                  Start Investing
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* AI Portfolio Insights */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg mr-3">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              AI Portfolio Insights
            </h3>
          </div>
          <div className="card-content">
            {dashboardData?.portfolio?.aiInsights ? (
              <div className="space-y-6">
                <div className="relative p-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 rounded-xl overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full blur-2xl opacity-20"></div>
                  <div className="text-sm text-blue-900 relative z-10 leading-relaxed">
                    {/* {dashboardData.portfolio.aiInsights} */}
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                    >
                      {dashboardData.portfolio.aiInsights ||
                        "No insights available."}
                    </ReactMarkdown>
                  </div>
                </div>

                {/* Risk Distribution */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-4 flex items-center">
                    <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                    Risk Distribution
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(
                      dashboardData.portfolio.riskDistribution || {}
                    ).map(([risk, amount]) => (
                      <div
                        key={risk}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                      >
                        <div className="flex items-center space-x-2">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              risk === "LOW"
                                ? "bg-green-500"
                                : risk === "MODERATE"
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                          ></div>
                          <span className="text-sm text-gray-700 capitalize font-medium">
                            {risk} Risk
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-900">
                          ₹{amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-200 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-gray-500">No portfolio insights available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      <div className="dashboard-card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="card-title flex items-center">
              <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg mr-3">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              Recommended for You
            </h3>
            <Link
              to="/app/products"
              className="text-sm text-primary-600 hover:text-primary-500 flex items-center transition-colors duration-200"
            >
              View all products
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardData?.recommendedProducts?.map((product) => (
              <div
                key={product.id}
                className="group relative overflow-hidden bg-white/50 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 hover:shadow-floating transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-primary-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors duration-200">
                      {product.name}
                    </h4>
                    <span
                      className={`badge ${
                        product.riskLevel === "LOW"
                          ? "badge-success"
                          : product.riskLevel === "MODERATE"
                          ? "badge-warning"
                          : "badge-danger"
                      }`}
                    >
                      {product.riskLevel}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    {product.investmentType.replace("_", " ")}
                  </p>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Annual Yield
                      </span>
                      <span className="font-bold text-green-600 text-lg">
                        {product.annualYield}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Min Investment
                      </span>
                      <span className="font-medium text-gray-900">
                        ₹{product.minInvestment.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/app/products/${product.id}`}
                    className="btn btn-primary btn-sm w-full group-hover:scale-105 transition-transform duration-200"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
