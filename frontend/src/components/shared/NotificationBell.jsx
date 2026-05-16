import { useState } from 'react'
import { useNotificationStore } from '../../store/notificationStore'
import { useNotifications } from '../../hooks/useNotifications'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { notifications, unread } = useNotificationStore()
  const { markAsRead } = useNotifications()

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="relative p-2 text-muted hover:text-ink transition-colors">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-primary text-on-primary text-caption rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-10 w-80 bg-white border border-hairline rounded-md shadow-panel z-50 overflow-hidden">
          <div className="p-4 border-b border-hairline">
            <p className="text-body-sm font-semibold text-ink">Notifications</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="p-4 text-body-sm text-muted">No notifications</p>
            )}
            {notifications.map(n => (
              <button key={n.id} onClick={() => markAsRead(n.id)}
                className={`w-full text-left p-4 border-b border-hairline hover:bg-surface-soft transition-colors ${n.is_read ? 'opacity-60' : ''}`}>
                <p className="text-body-sm font-semibold text-ink">{n.title}</p>
                <p className="text-caption text-muted mt-1">{n.message}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
