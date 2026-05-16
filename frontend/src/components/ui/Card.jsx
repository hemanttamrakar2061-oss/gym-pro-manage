export function DarkCard({ className = '', children, ...props }) {
  return (
    <div className={`bg-white border border-hairline rounded-md p-8 shadow-card ${className}`} {...props}>
      {children}
    </div>
  )
}

export function LightCard({ className = '', children, ...props }) {
  return (
    <div className={`bg-white border border-hairline rounded-md p-8 shadow-card ${className}`} {...props}>
      {children}
    </div>
  )
}
