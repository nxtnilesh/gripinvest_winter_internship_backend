import { Link } from 'react-router-dom'
import { ArrowRight, TrendingUp, Shield, Users, BarChart3 } from 'lucide-react'

const LandingPage = () => {
  const features = [
    {
      icon: TrendingUp,
      title: 'Smart Investments',
      description: 'AI-powered investment recommendations tailored to your risk appetite and financial goals.'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Bank-grade security with comprehensive transaction logging and monitoring.'
    },
    {
      icon: Users,
      title: 'Expert Guidance',
      description: 'Access to professional investment advice and portfolio management tools.'
    },
    {
      icon: BarChart3,
      title: 'Real-time Analytics',
      description: 'Track your portfolio performance with detailed analytics and insights.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 bg-black">
      {/* Header */}
      <header className="backdrop-blur-xl bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">Grip Invest</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/auth/login"
                className="text-white/80 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link
                to="/auth/signup"
                className="btn btn-primary btn-md bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        {/* Animated background elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse-modern"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-modern" style={{ animationDelay: '1s' }}></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 animate-fade-in-up">
              Invest Smart, 
              <span className="block bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                Grow Fast
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed">
              Join thousands of investors who trust Grip Invest for their financial growth. 
              Get AI-powered recommendations, secure transactions, and expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center animate-slide-in-right">
              <Link
                to="/auth/signup"
                className="btn btn-lg bg-white text-primary-600 hover:bg-gray-50 hover:scale-105 transition-transform duration-200 shadow-2xl"
              >
                Start Investing Today
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/auth/login"
                className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 hover:scale-105 transition-all duration-200 backdrop-blur-sm bg-white/10"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 backdrop-blur-sm bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in-up">
              Why Choose <span className="gradient-text">Grip Invest</span>?
            </h2>
            <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
              We combine cutting-edge technology with financial expertise to deliver 
              the best investment experience for our users.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group text-center glass-card p-8 hover:scale-105 transition-all duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-200 shadow-lg">
                  <feature.icon className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 backdrop-blur-sm bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="glass-card p-8 group hover:scale-105 transition-transform duration-300">
              <div className="text-5xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-4 group-hover:scale-110 transition-transform duration-200">10K+</div>
              <div className="text-white/80 text-lg font-medium">Active Investors</div>
            </div>
            <div className="glass-card p-8 group hover:scale-105 transition-transform duration-300">
              <div className="text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent mb-4 group-hover:scale-110 transition-transform duration-200">₹50Cr+</div>
              <div className="text-white/80 text-lg font-medium">Assets Under Management</div>
            </div>
            <div className="glass-card p-8 group hover:scale-105 transition-transform duration-300">
              <div className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-4 group-hover:scale-110 transition-transform duration-200">15%</div>
              <div className="text-white/80 text-lg font-medium">Average Annual Returns</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        {/* Animated background elements */}
        <div className="absolute top-10 left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse-modern"></div>
        <div className="absolute bottom-10 right-20 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse-modern" style={{ animationDelay: '1.5s' }}></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in-up">
            Ready to Start Your Investment Journey?
          </h2>
          <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed">
            Join Grip Invest today and take control of your financial future with 
            our innovative investment platform.
          </p>
          <Link
            to="/auth/signup"
            className="btn btn-lg bg-white text-primary-600 hover:bg-gray-50 hover:scale-105 transition-transform duration-200 shadow-2xl animate-slide-in-right"
          >
            Get Started Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="backdrop-blur-xl bg-black/20 border-t border-white/20 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-3xl font-bold text-white mb-6 gradient-text">Grip Invest</h3>
            <p className="text-white/70 mb-8 text-lg">
              Your trusted partner in investment and financial growth.
            </p>
            <p className="text-white/50 text-sm">
              © 2025. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
