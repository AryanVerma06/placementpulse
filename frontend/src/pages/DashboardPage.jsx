import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function deadlineLabel(daysLeft) {
  if (daysLeft === 0) return 'Today'
  if (daysLeft === 1) return 'Tomorrow'
  return `In ${daysLeft} days`
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-7">
          <h2 className="text-lg font-semibold text-slate-800">Hey {firstName} 👋</h2>
          <p className="text-sm text-slate-500 mt-0.5">Placement season is on. Here's your snapshot.</p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <div className="w-4 h-4 border-2 border-slate-300 border-t-indigo-500 rounded-full animate-spin" />
            Loading...
          </div>
        ) : stats ? (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Applied" value={stats.total} accent="indigo" />
              <StatCard label="Active" value={stats.active} sub="In progress" accent="blue" />
              <StatCard label="Offers" value={stats.offers} accent="green" />
              <StatCard label="Rejection Rate" value={`${stats.reject_rate}%`} sub={`${stats.rejected} rejected`} accent="red" />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Deadlines */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-700">Upcoming Deadlines</h3>
                  <span className="text-xs text-slate-400">Next 7 days</span>
                </div>
                {stats.upcoming_deadlines.length === 0 ? (
                  <div className="py-4 text-center">
                    <p className="text-sm text-slate-400">No deadlines coming up.</p>
                    <p className="text-xs text-slate-300 mt-0.5">You're all clear for now.</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {stats.upcoming_deadlines.map(d => (
                      <Link
                        key={d.id}
                        to={`/applications/${d.id}`}
                        className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-slate-800 font-medium">{d.company}</p>
                            <p className="text-xs text-slate-400">OA Deadline</p>
                          </div>
                        </div>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                          d.days_left === 0 ? 'bg-red-50 text-red-600' :
                          d.days_left === 1 ? 'bg-orange-50 text-orange-600' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {deadlineLabel(d.days_left)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Overview */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Overview</h3>
                <div className="space-y-3">
                  <Link
                    to="/applications"
                    className="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors"
                  >
                    <span className="text-sm text-indigo-700 font-medium">View all applications</span>
                    <span className="text-indigo-400 text-sm">→</span>
                  </Link>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500">
                      {stats.total === 0
                        ? 'No applications yet. Head to the Applications page to get started.'
                        : `You've applied to ${stats.total} ${stats.total === 1 ? 'company' : 'companies'}. Keep going!`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-red-500">Failed to load stats.</p>
        )}
      </div>
    </div>
  )
}
