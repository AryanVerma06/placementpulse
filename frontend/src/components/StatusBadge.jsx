const statusConfig = {
  Applied:  { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  OA:       { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  Interview:{ bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  HR:       { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  Offer:    { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  Rejected: { bg: 'bg-red-50',    text: 'text-red-600',    border: 'border-red-200' },
}

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.Applied
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
      {status}
    </span>
  )
}
