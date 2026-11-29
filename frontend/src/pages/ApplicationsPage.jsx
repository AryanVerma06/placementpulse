import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import StatusBadge from '../components/StatusBadge'
import AddApplicationModal from '../components/AddApplicationModal'
import api from '../api/axios'

const STATUS_FILTERS = ['All', 'Applied', 'OA', 'Interview', 'HR', 'Offer', 'Rejected']

// Company initial avatar with deterministic color
const avatarColors = [
  'bg-indigo-100 text-indigo-700',
  'bg-purple-100 text-purple-700',
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700',
  'bg-teal-100 text-teal-700',
]

function CompanyAvatar({ name }) {
  const color = avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length]
  return (
    <div className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-semibold flex-shrink-0 ${color}`}>
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const fetchApplications = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter !== 'All') params.set('status', statusFilter)
    if (search) params.set('search', search)

    api.get(`/applications?${params}`)
      .then(res => setApplications(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchApplications()
  }, [statusFilter, search])

  const handleAdded = () => {
    fetchApplications()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Applications</h2>
            {!loading && (
              <p className="text-xs text-slate-400 mt-0.5">
                {applications.length} {applications.length === 1 ? 'company' : 'companies'}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            + Add Company
          </button>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search company..."
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-56 bg-white shadow-sm"
          />
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  statusFilter === s
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-slate-400 p-6">
              <div className="w-4 h-4 border-2 border-slate-300 border-t-indigo-500 rounded-full animate-spin" />
              Loading...
            </div>
          ) : applications.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <span className="text-slate-400 text-lg">📋</span>
              </div>
              <p className="text-sm font-medium text-slate-600">No applications found</p>
              <p className="text-xs text-slate-400 mt-1">
                {statusFilter !== 'All' || search
                  ? 'Try clearing the filters.'
                  : 'Click "+ Add Company" to log your first application.'}
              </p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Company</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Role</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Status</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3 hidden sm:table-cell">CTC</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3 hidden md:table-cell">Applied</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-4 py-3 hidden md:table-cell">Rounds</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => navigate(`/applications/${app.id}`)}
                    className="border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <CompanyAvatar name={app.company} />
                        <span className="text-sm font-medium text-slate-800">{app.company}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{app.role}</td>
                    <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                    <td className="px-4 py-3 text-sm text-slate-400 hidden sm:table-cell">{app.ctc || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-400 hidden md:table-cell">{app.date_applied}</td>
                    <td className="px-4 py-3 text-sm text-slate-400 hidden md:table-cell">{app.rounds_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <AddApplicationModal
          onClose={() => setShowModal(false)}
          onAdded={handleAdded}
        />
      )}
    </div>
  )
}
