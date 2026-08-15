import React from 'react'
import { IconShield } from '../common/Icons'

export default function Sidebar({ activeTab, setActiveTab, user, items, onLogoutClick }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand-mark">
          <IconShield />
        </div>
        <div>
          <div className="brand-name">VEIL-MESH</div>
          <div className="brand-subtitle">Operational Network</div>
        </div>
      </div>

      <nav className="nav-list">
        {items.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-indicator" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
        <div className="user-meta">
          <div className="user-name">{user.name}</div>
          <div className="user-role">{user.role}</div>
          <div className="user-callsign">{user.callsign}</div>
        </div>
        <button type="button" className="logout-button" onClick={onLogoutClick}>
          Terminate Session
        </button>
      </div>
    </aside>
  )
}
