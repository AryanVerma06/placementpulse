const accentMap = {
  indigo: 'border-l-indigo-500',
  green:  'border-l-green-500',
  red:    'border-l-red-400',
  blue:   'border-l-blue-500',
}

export default function StatCard({ label, value, sub, accent }) {
  const accentClass = accentMap[accent] || 'border-l-slate-200'

  return (
    <div className={`bg-white border border-slate-200 border-l-4 ${accentClass} rounded-lg p-4 shadow-sm`}>
      <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  )
}
