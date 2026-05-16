export default function Spinner({ className = '' }) {
  return (
    <div className={`inline-block w-6 h-6 border-2 border-hairline border-t-primary rounded-full animate-spin ${className}`} />
  )
}
