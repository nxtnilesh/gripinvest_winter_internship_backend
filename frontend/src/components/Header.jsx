import { Menu, Bell, User } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/auth/login')
  }

  return (
    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 backdrop-blur-xl bg-white/80 border-b border-white/20 px-4 shadow-glass sm:gap-x-6 sm:px-6 lg:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        className="-m-2.5 p-2.5 text-gray-700 hover:text-primary-600 transition-colors duration-200 lg:hidden"
        onClick={onMenuClick}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Separator */}
      <div className="h-6 w-px bg-gradient-to-b from-transparent via-gray-200 to-transparent lg:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1"></div>
        
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Notifications */}
          <button
            type="button"
            className="relative -m-2.5 p-2.5 text-gray-400 hover:text-primary-600 transition-colors duration-200 hover:bg-primary-50 rounded-lg"
          >
            <span className="sr-only">View notifications</span>
            <Bell className="h-6 w-6" aria-hidden="true" />
            {/* Notification badge */}
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-gradient-to-r from-red-400 to-red-500 rounded-full animate-pulse"></span>
          </button>

          {/* Separator */}
          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gradient-to-b lg:from-transparent lg:via-gray-200 lg:to-transparent" aria-hidden="true" />

          {/* Profile dropdown */}
          <div className="relative">
            <button
              type="button"
              className="flex items-center p-1.5 rounded-xl hover:bg-white/50 transition-all duration-200"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <span className="sr-only">Open user menu</span>
              <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center shadow-lg">
                <User className="h-5 w-5 text-white" />
              </div>
              <span className="hidden lg:flex lg:items-center">
                <span className="ml-4 text-sm font-semibold leading-6 text-gray-900" aria-hidden="true">
                  {user?.firstName} {user?.lastName}
                </span>
              </span>
            </button>

            {/* Dropdown menu */}
            {showUserMenu && (
              <div className="absolute right-0 z-10 mt-2.5 w-40 origin-top-right rounded-xl bg-white/95 backdrop-blur-xl py-2 shadow-floating ring-1 ring-white/20 focus:outline-none animate-slide-in-right">
                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    navigate('/app/profile')
                  }}
                  className="block w-full px-4 py-2 text-left text-sm leading-6 text-gray-900 hover:bg-primary-50 transition-colors duration-200"
                >
                  Your profile
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full px-4 py-2 text-left text-sm leading-6 text-red-600 hover:bg-red-50 transition-colors duration-200"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header
