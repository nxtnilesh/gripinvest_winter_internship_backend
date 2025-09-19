import { NavLink, useLocation } from 'react-router-dom'
import { 
  Home, 
  TrendingUp, 
  Package, 
  Wallet, 
  BarChart3, 
  FileText, 
  User, 
  Settings,
  Shield,
  X
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { clsx } from 'clsx'

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation()
  const { user } = useAuthStore()
  const isAdmin = user?.email?.includes('admin')

  const navigation = [
    { name: 'Dashboard', href: '/app/dashboard', icon: Home },
    { name: 'Products', href: '/app/products', icon: Package },
    { name: 'Investments', href: '/app/investments', icon: Wallet },
    { name: 'Portfolio', href: '/app/portfolio', icon: BarChart3 },
    { name: 'Transaction Logs', href: '/app/transactions', icon: FileText },
    { name: 'Profile', href: '/app/profile', icon: User },
  ]

  const adminNavigation = [
    { name: 'Admin Products', href: '/app/admin/products', icon: Settings },
    { name: 'Admin Investments', href: '/app/admin/investments', icon: TrendingUp },
    { name: 'Admin Logs', href: '/app/admin/logs', icon: Shield },
  ]

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.href
    return (
      <NavLink
        to={item.href}
        onClick={onClose}
        className={clsx(
          'group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden',
          isActive
            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg'
            : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 hover:shadow-md'
        )}
      >
        {isActive && (
          <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-primary-500 opacity-20"></div>
        )}
        <item.icon
          className={clsx(
            'mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200',
            isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary-600'
          )}
        />
        <span className="relative z-10">{item.name}</span>
      </NavLink>
    )
  }

  return (
    <>
      {/* Mobile sidebar */}
      <div className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 backdrop-blur-xl bg-white/95 shadow-floating transform transition-transform duration-300 ease-in-out lg:hidden',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/20">
          <h1 className="text-xl font-bold gradient-text">Grip Invest</h1>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-500 hover:bg-white/50 transition-all duration-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <nav className="mt-5 px-2 space-y-1">
          {navigation.map((item) => (
            <NavItem key={item.name} item={item} />
          ))}
          
          {isAdmin && (
            <>
              <div className="border-t border-white/20 my-4" />
              <div className="px-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Admin
                </h3>
              </div>
              {adminNavigation.map((item) => (
                <NavItem key={item.name} item={item} />
              ))}
            </>
          )}
        </nav>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col backdrop-blur-xl bg-white/95 shadow-floating border-r border-white/20">
          <div className="flex h-16 items-center px-4 border-b border-white/20">
            <h1 className="text-xl font-bold gradient-text">Grip Invest</h1>
          </div>
          
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => (
              <NavItem key={item.name} item={item} />
            ))}
            
            {isAdmin && (
              <>
                <div className="border-t border-white/20 my-4" />
                <div className="px-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Admin
                  </h3>
                </div>
                {adminNavigation.map((item) => (
                  <NavItem key={item.name} item={item} />
                ))}
              </>
            )}
          </nav>
        </div>
      </div>
    </>
  )
}

export default Sidebar
