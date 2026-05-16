export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-body-sm text-muted font-medium">{label}</label>}
      <input
        className={`w-full rounded-sm border border-hairline bg-white text-ink px-4 py-3.5 text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink transition ${error ? 'border-red-400' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-caption text-red-500">{error}</p>}
    </div>
  )
}
