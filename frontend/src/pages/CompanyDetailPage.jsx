import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import StatusBadge from '../components/StatusBadge'
import AddRoundModal from '../components/AddRoundModal'
import EditApplicationModal from '../components/EditApplicationModal'
import api from '../api/axios'

const PIPELINE = ['Applied', 'OA', 'Interview', 'HR', 'Offer']

const resultStyle = {
  Cleared:  'text-green-600 font-medium',
  Rejected: 'text-red-500 font-medium',
  Pending:  'text-slate-400',
}

export default function CompanyDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showRoundModal, setShowRoundModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    api.get(`/applications/${id}`)
      .then(res => setApp(res.data))
      .catch(() => navigate('/applications'))
      .finally(() => setLoading(false))
  }, [id])

  const handleUpdateStatus = async (newStatus) => {
    if (updatingStatus || app.status === newStatus) return
    setUpdatingStatus(true)
    try {
      const res = await api.put(`/applications/${id}`, { status: newStatus })
      setApp(prev => ({ ...prev, status: res.data.status }))
    } catch (err) {
      console.error('Failed to update status', err)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this application? This cannot be undone.')) return
    setDeleting(true)
    try {
      await api.delete(`/applications/${id}`)
      navigate('/applications')
    } catch {
      setDeleting(false)
    }
  }

  const handleDeleteRound = async (roundId) => {
    if (!window.confirm('Delete this round?')) return
    try {
      await api.delete(`/rounds/${roundId}`)
      setApp(prev => ({ ...prev, rounds: prev.rounds.filter(r => r.id !== roundId) }))
    } catch (err) {
      console.error(err)
    }
  }

  const handleRoundAdded = (newRound) => {
    setApp(prev => ({ ...prev, rounds: [...(prev.rounds || []), newRound] }))
  }

  const handleApplicationUpdated = (updatedApp) => {
    setApp(prev => ({ ...prev, ...updatedApp }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-12 flex items-center justify-center gap-2 text-sm text-slate-400">
          <div className="w-4 h-4 border-2 border-slate-300 border-t-indigo-500 rounded-full animate-spin" />
          Loading...
        </div>
      </div>
    )
  }

  if (!app) return null

  const pipelineIndex = PIPELINE.indexOf(app.status)
  const isRejected = app.status === 'Rejected'

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Back */}
        <div className="mb-4">
          <Link to="/applications" className="text-xs text-slate-500 hover:text-slate-700 font-medium">
            ← Back to Applications
          </Link>
        </div>

        {/* Company Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-5 shadow-sm">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-slate-800">{app.company}</h2>
                <StatusBadge status={app.status} />
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {[app.role, app.location, app.ctc].filter(Boolean).join(' · ')}
              </p>
              <div className="flex items-center gap-3 mt-3 flex-wrap text-xs text-slate-400">
                <span>Applied on {app.date_applied}</span>
                {app.oa_deadline && (
                  <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded font-medium">
                    OA Deadline: {app.oa_deadline}
                  </span>
                )}
                {app.job_link && (
                  <a
                    href={app.job_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline font-medium"
                  >
                    Job Posting ↗
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                ✏️ Edit Details
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>

          {/* Interactive Pipeline & Progress Updater */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Application Progress</p>
              <span className="text-xs text-slate-400">Click any stage to update status</span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {PIPELINE.map((stage, i) => {
                const isPassed = !isRejected && pipelineIndex !== -1 && i < pipelineIndex
                const isCurrent = !isRejected && pipelineIndex === i

                return (
                  <div key={stage} className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleUpdateStatus(stage)}
                      disabled={updatingStatus}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        isCurrent
                          ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200'
                          : isPassed
                          ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {isPassed && '✓ '}
                      {stage}
                    </button>
                    {i < PIPELINE.length - 1 && (
                      <span className="text-slate-300 text-xs select-none">→</span>
                    )}
                  </div>
                )
              })}

              {/* Quick toggle for Rejected status */}
              <div className="ml-auto flex items-center gap-2 mt-2 sm:mt-0">
                {isRejected ? (
                  <button
                    onClick={() => handleUpdateStatus('Applied')}
                    disabled={updatingStatus}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                  >
                    ↺ Reopen Application
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpdateStatus('Rejected')}
                    disabled={updatingStatus}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Mark as Rejected
                  </button>
                )}
              </div>
            </div>

            {isRejected && (
              <div className="mt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md font-medium">
                  <span>❌</span> Application closed (Rejected)
                </span>
              </div>
            )}
          </div>

          {/* Notes */}
          {app.notes && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notes</p>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{app.notes}</p>
            </div>
          )}
        </div>

        {/* Rounds Section */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Round History
                {app.rounds?.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-slate-400">({app.rounds.length})</span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Log interviews, technical assessments, and results</p>
            </div>
            <button
              onClick={() => setShowRoundModal(true)}
              className="text-xs font-medium text-indigo-600 border border-indigo-200 bg-indigo-50/50 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              + Add Round
            </button>
          </div>

          {!app.rounds || app.rounds.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg">
              <p className="text-sm text-slate-500">No interview rounds recorded yet.</p>
              <p className="text-xs text-slate-400 mt-1">Click "+ Add Round" to log DSA, System Design, or HR rounds.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {app.rounds.map((round, i) => (
                <div key={round.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold mt-0.5">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-800">{round.round_type}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        round.result === 'Cleared' ? 'bg-green-50 text-green-700 border border-green-200' :
                        round.result === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-200' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {round.result}
                      </span>
                      {round.date && (
                        <span className="text-xs text-slate-400">📅 {round.date}</span>
                      )}
                    </div>
                    {round.notes && (
                      <p className="text-xs text-slate-600 mt-1.5 break-words bg-white p-2 rounded border border-slate-100">
                        {round.notes}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteRound(round.id)}
                    title="Delete round"
                    className="text-slate-300 hover:text-red-500 transition-colors p-1 text-lg leading-none"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showRoundModal && (
        <AddRoundModal
          applicationId={app.id}
          onClose={() => setShowRoundModal(false)}
          onAdded={handleRoundAdded}
        />
      )}

      {showEditModal && (
        <EditApplicationModal
          application={app}
          onClose={() => setShowEditModal(false)}
          onUpdated={handleApplicationUpdated}
        />
      )}
    </div>
  )
}
