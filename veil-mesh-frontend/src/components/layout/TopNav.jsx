import React from 'react'
import { IconSearch } from '../common/Icons'

export default function TopNav({ wsConnected, searchQuery, setSearchQuery, currentTime, notificationCount, user }) {
  const formattedDate = currentTime.toLocaleString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC'
  })

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className={`live-status ${wsConnected ? 'up' : 'down'}`}>
          <span className="status-dot" />
          Secure Link: {wsConnected ? 'Connected' : 'Degraded'}
        </div>
        <div className="timestamp">{formattedDate} UTC</div>
      </div>

      <div className="topbar-right">
        <div className="search-wrap">
          <span className="search-icon"><IconSearch /></span>
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search alerts, units, logs"
            aria-label="Search operational data"
          />
        </div>

        <div className="notification-chip" title="Unread notifications">
          <span className="notification-bell">◔</span>
          {notificationCount > 0 && <span className="notification-count">{notificationCount}</span>}
        </div>

        <div className="user-summary">
          <div className="mini-avatar">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
          <div>
            <div className="mini-user-name">{user.name}</div>
            <div className="mini-user-role">{user.role}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
