const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-deep',
  dark:    'bg-white text-ink border border-hairline-dark hover:bg-surface-soft',
  soft:    'bg-surface-soft text-ink hover:bg-faint',
  cobalt:  'bg-primary text-on-primary hover:bg-primary-deep',
  danger:  'bg-red-600 text-white hover:bg-red-700',
  ghost:   'bg-transparent text-muted hover:text-ink',
  outline: 'bg-transparent text-ink border border-hairline-dark hover:bg-surface-soft',
}
const sizes = {
  sm: 'px-4 py-2 text-sm font-semibold',
  md: 'px-6 py-3 text-body-md font-semibold',
  lg: 'px-8 py-4 text-heading-sm font-semibold',
}

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <button
      className={`rounded-sm transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
