import React, { useEffect, useMemo, useState } from 'react'
import { CURRENT_USER, INITIAL_TEAM_MESSAGES } from './mock/dummyData'

import Sidebar from './components/layout/Sidebar'
import TopNav from './components/layout/TopNav'

import Dashboard from './pages/Dashboard'
import {
  OperationsPage,
  PersonnelPage,
  UnitsPage,
  MissionsPage,
  IntelligencePage,
  LocationsPage,
  VehiclesPage,
  EquipmentPage,
  LogisticsPage,
  CommunicationsPage,
  ReportsPage,
  SettingsPage
} from './pages/SectionPages'

const navItems = [
  { id: 'command', label: 'Command Center' },
  { id: 'operations', label: 'Operations' },
  { id: 'personnel', label: 'Personnel' },
  { id: 'units', label: 'Units' },
  { id: 'missions', label: 'Missions' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'locations', label: 'Locations' },
  { id: 'vehicles', label: 'Vehicles' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'communications', label: 'Communication' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'System Settings' }
]

const initialAlerts = [
  { id: 1, label: 'Unidentified movement near ridge line', severity: 'critical', source: 'OUTPOST-12', time: '08:41Z', detail: 'Three signatures detected within 320m of sector boundary' },
  { id: 2, label: 'Fuel convoy delayed by weather', severity: 'warning', source: 'LOG-03', time: '08:32Z', detail: 'Supply route to Bravo encampment reduced to 62% speed' },
  { id: 3, label: 'Vehicle maintenance inspection passed', severity: 'info', source: 'FLEET-4', time: '08:16Z', detail: 'Tracked transport M-107 clearance completed without anomalies' },
  { id: 4, label: 'Encrypted relay stable', severity: 'success', source: 'COMMS-2', time: '08:05Z', detail: 'Secure backhaul latency remains below 42 ms' }
]

const initialNotifications = [
  { id: 1, label: 'Mission update received', time: '08:44Z', unread: true },
  { id: 2, label: 'Quartermaster confirms resupply', time: '08:30Z', unread: true },
  { id: 3, label: 'Patrol team checkpoint verified', time: '08:17Z', unread: false }
]

export default function App() {
  const [authState, setAuthState] = useState('register')
  const [activeTab, setActiveTab] = useState('command')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [alerts, setAlerts] = useState(initialAlerts)
  const [notifications, setNotifications] = useState(initialNotifications)
  const [wsConnected, setWsConnected] = useState(true)
  const [teamMessages, setTeamMessages] = useState(INITIAL_TEAM_MESSAGES)
  const [chatDraft, setChatDraft] = useState('')
  const [chatTarget, setChatTarget] = useState('Bravo Team')
  const [chatChannel, setChatChannel] = useState('operations')
  const [chatConnected, setChatConnected] = useState(false)
  const [teamActions, setTeamActions] = useState([
    {
      id: 'cmd-101',
      team: 'Bravo Team',
      channel: 'operations',
      action: 'Hold ridge checkpoint and maintain thermal surveillance.',
      status: 'pending',
      priority: 'high',
      timestamp: '10:48 UTC'
    },
    {
      id: 'cmd-102',
      team: 'Logistics',
      channel: 'logistics',
      action: 'Advance fuel convoy to east depot before 12:15 UTC.',
      status: 'acknowledged',
      priority: 'medium',
      timestamp: '10:32 UTC'
    }
  ])
  const [commandDraft, setCommandDraft] = useState('')
  const [commandTarget, setCommandTarget] = useState('Bravo Team')
  const [commandChannel, setCommandChannel] = useState('operations')
  const [commandPriority, setCommandPriority] = useState('high')

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadMessages = async () => {
      try {
        const response = await fetch('http://localhost:8000/team-messages')
        if (!response.ok) return
        const data = await response.json()
        if (!cancelled && Array.isArray(data) && data.length) {
          setTeamMessages(data)
        }
      } catch (error) {
        console.warn('Team message feed unavailable:', error)
      }
    }

    loadMessages()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8000/ws/chat')

    socket.onopen = () => setChatConnected(true)
    socket.onclose = () => setChatConnected(false)
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.type === 'history' && Array.isArray(payload.messages)) {
          setTeamMessages(payload.messages)
          return
        }

        if (payload.type === 'message' && payload.message) {
          setTeamMessages((prev) => [payload.message, ...prev].slice(0, 12))
        }
      } catch (error) {
        console.warn('Unable to parse chat payload:', error)
      }
    }

    return () => socket.close()
  }, [])

  useEffect(() => {
    const pulse = setInterval(() => {
      setAlerts((prev) => {
        const next = [...prev]
        if (next.length >= 5) next.pop()
        next.unshift({
          id: Date.now(),
          label: 'Patrol sweep update received',
          severity: 'info',
          source: 'OP-17',
          time: new Date().toLocaleTimeString('en-GB', { hour12: false, timeZone: 'UTC' }) + 'Z',
          detail: 'Route integrity remains within tolerance across Sector Delta'
        })
        return next
      })
    }, 22000)

    return () => clearInterval(pulse)
  }, [])

  useEffect(() => {
    const pulse = setInterval(() => {
      setNotifications((prev) => {
        const updated = [...prev]
        updated[0] = { ...updated[0], unread: false }
        return updated
      })
    }, 15000)

    return () => clearInterval(pulse)
  }, [])

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  )

  const filteredAlerts = useMemo(() => {
    if (!searchQuery.trim()) return alerts
    return alerts.filter((item) =>
      [item.label, item.source, item.detail].join(' ').toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [alerts, searchQuery])

  const handleSendMessage = async () => {
    const trimmed = chatDraft.trim()
    if (!trimmed) return

    const payload = {
      fromTeam: 'Alpha Team',
      toTeam: chatTarget,
      channel: chatChannel,
      priority: 'normal',
      message: trimmed
    }

    const fallbackMessage = {
      id: `local-${Date.now()}`,
      fromTeam: payload.fromTeam,
      toTeam: payload.toTeam,
      channel: payload.channel,
      priority: payload.priority,
      message: payload.message,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }) + ' UTC'
    }

    try {
      const response = await fetch('http://localhost:8000/team-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) throw new Error('message failed')

      const saved = await response.json()
      setTeamMessages((prev) => [saved, ...prev].slice(0, 12))
    } catch (error) {
      setTeamMessages((prev) => [fallbackMessage, ...prev].slice(0, 12))
    }

    setChatDraft('')
  }

  const handleSendCommand = async () => {
    const trimmed = commandDraft.trim()
    if (!trimmed) return

    const payload = {
      team: commandTarget,
      channel: commandChannel,
      action: trimmed,
      priority: commandPriority,
      status: 'pending'
    }

    try {
      const response = await fetch('http://localhost:8000/team-actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) throw new Error('command failed')
      const data = await response.json()
      setTeamActions((prev) => [data, ...prev].slice(0, 10))
    } catch (error) {
      setTeamActions((prev) => [{
        id: `local-command-${Date.now()}`,
        team: payload.team,
        channel: payload.channel,
        action: payload.action,
        priority: payload.priority,
        status: payload.status,
        timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }) + ' UTC'
      }, ...prev].slice(0, 10))
    }

    setCommandDraft('')
  }

  const handleAcknowledgeAction = async (actionId) => {
    try {
      const response = await fetch(`http://localhost:8000/team-actions/${actionId}/ack`, {
        method: 'POST'
      })

      if (!response.ok) throw new Error('ack failed')
      const updated = await response.json()
      setTeamActions((prev) => prev.map((item) => item.id === actionId ? { ...item, status: updated.status || 'acknowledged' } : item))
    } catch (error) {
      setTeamActions((prev) => prev.map((item) => item.id === actionId ? { ...item, status: 'acknowledged' } : item))
    }
  }

  if (authState === 'register') {
    return (
      <div className="login-shell">
        <div className="login-card register-card">
          <div className="login-eyebrow">Secure access</div>
          <h2>Register Tactical Console</h2>
          <p>Create a field access profile before entering the operations network.</p>

          <div className="auth-form">
            <div className="auth-row two-col">
              <label>
                <span>Operator name</span>
                <input type="text" defaultValue="Capt. Arvind Nair" />
              </label>
              <label>
                <span>Callsign</span>
                <input type="text" defaultValue="COMMANDER-ACTUAL" />
              </label>
            </div>

            <div className="auth-row two-col">
              <label>
                <span>Unit</span>
                <input type="text" defaultValue="4th Recon Detachment" />
              </label>
              <label>
                <span>Role</span>
                <input type="text" defaultValue="Sector Coord." />
              </label>
            </div>

            <div className="auth-row">
              <label>
                <span>Email / identity</span>
                <input type="email" defaultValue="a.nair@defense.mesh.local" />
              </label>
            </div>

            <div className="auth-row">
              <label>
                <span>Passphrase</span>
                <input type="password" defaultValue="TacticalKey2026!" />
              </label>
            </div>

            <button className="primary-button" onClick={() => setAuthState('login')}>
              Create Access Profile
            </button>
          </div>

          <div className="auth-footer">
            Already provisioned?
            <button type="button" className="text-link" onClick={() => setAuthState('login')}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (authState === 'login') {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="login-eyebrow">Secure access</div>
          <h2>Field Operations Network</h2>
          <p>Authenticate to continue to the command dashboard.</p>
          <div className="auth-form">
            <div className="auth-row">
              <label>
                <span>Callsign / identity</span>
                <input type="text" defaultValue="Capt. Arvind Nair" />
              </label>
            </div>
            <div className="auth-row">
              <label>
                <span>Passphrase</span>
                <input type="password" defaultValue="TacticalKey2026!" />
              </label>
            </div>
            <button className="primary-button" onClick={() => setAuthState('authenticated')}>
              Authenticate
            </button>
          </div>
          <div className="auth-footer">
            New registration?
            <button type="button" className="text-link" onClick={() => setAuthState('register')}>
              Register node
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={CURRENT_USER}
        items={navItems}
        onLogoutClick={() => setAuthState('login')}
      />

      <main className="content-shell">
        <TopNav
          currentTime={currentTime}
          wsConnected={wsConnected}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          notificationCount={unreadCount}
          user={CURRENT_USER}
        />

        <section className="page-section">
          {activeTab === 'command' && (
            <Dashboard
              activeTab={activeTab}
              alerts={filteredAlerts}
              currentTime={currentTime}
              searchQuery={searchQuery}
              wsConnected={wsConnected}
            />
          )}
          {activeTab === 'operations' && <OperationsPage />}
          {activeTab === 'personnel' && <PersonnelPage />}
          {activeTab === 'units' && <UnitsPage />}
          {activeTab === 'missions' && <MissionsPage />}
          {activeTab === 'intelligence' && <IntelligencePage />}
          {activeTab === 'locations' && <LocationsPage />}
          {activeTab === 'vehicles' && <VehiclesPage />}
          {activeTab === 'equipment' && <EquipmentPage />}
          {activeTab === 'logistics' && <LogisticsPage />}
          {activeTab === 'communications' && (
            <CommunicationsPage
              messages={teamMessages}
              onSendMessage={handleSendMessage}
              draft={chatDraft}
              setDraft={setChatDraft}
              channel={chatChannel}
              setChannel={setChatChannel}
              targetTeam={chatTarget}
              setTargetTeam={setChatTarget}
              chatConnected={chatConnected}
              teamActions={teamActions}
              onSendCommand={handleSendCommand}
              commandDraft={commandDraft}
              setCommandDraft={setCommandDraft}
              commandTarget={commandTarget}
              setCommandTarget={setCommandTarget}
              commandChannel={commandChannel}
              setCommandChannel={setCommandChannel}
              commandPriority={commandPriority}
              setCommandPriority={setCommandPriority}
              onAcknowledgeAction={handleAcknowledgeAction}
            />
          )}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'settings' && <SettingsPage />}
        </section>
      </main>
    </div>
  )
}
