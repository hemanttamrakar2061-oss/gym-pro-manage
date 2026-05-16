const variants = {
  active:    'bg-green-50 text-green-700',
  expired:   'bg-red-50 text-red-600',
  expiring:  'bg-yellow-50 text-yellow-700',
  pending:   'bg-yellow-50 text-yellow-700',
  suspended: 'bg-gray-100 text-gray-500',
  featured:  'bg-primary text-on-primary',
  neutral:   'bg-surface-soft text-ink',
}

export default function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-caption font-semibold ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  )
}
