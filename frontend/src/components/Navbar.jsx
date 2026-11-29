import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-6">
          {/* Logo mark */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">P</span>
            </div>
            <span className="text-slate-800 font-semibold text-sm">PlacementPulse</span>
          </div>

          <div className="flex items-center gap-1">
            <Link
              to="/dashboard"
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                isActive('/dashboard')
                  ? 'bg-slate-100 text-slate-900 font-medium'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/applications"
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                isActive('/applications')
                  ? 'bg-slate-100 text-slate-900 font-medium'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Applications
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* User avatar */}
          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm text-slate-500 hidden sm:block">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-400 hover:text-slate-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
