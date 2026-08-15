import React from 'react'

function SectionCard({ title, children, aside }) {
  return (
    <div className="panel" style={{ padding: '18px' }}>
      <div className="panel-title-row" style={{ marginBottom: '14px' }}>
        <div>
          <div className="panel-kicker">Operations</div>
          <h3>{title}</h3>
        </div>
        {aside ? <span className="trend neutral">{aside}</span> : null}
      </div>
      {children}
    </div>
  )
}

export function OperationsPage() {
  const ops = [
    { name: 'Sector North Sweep', status: 'Active', progress: 74, owner: 'Alpha Team', eta: '14:20Z' },
    { name: 'Convoy Escort Route 9', status: 'Delayed', progress: 58, owner: 'Bravo Unit', eta: '16:40Z' },
    { name: 'Logistics Replenishment', status: 'Stable', progress: 89, owner: 'Supply Wing', eta: '12:10Z' }
  ]

  return (
    <SectionCard title="Operations overview" aside="14 active">
      <div className="stack-list">
        {ops.map((op) => (
          <div key={op.name} className="detail-row">
            <div className="detail-head">
              <strong>{op.name}</strong>
              <span className={`small-tag ${op.status.toLowerCase().replace(/\s+/g, '-')}`}>{op.status}</span>
            </div>
            <div className="detail-meta">Owner: {op.owner} · ETA {op.eta}</div>
            <div className="readiness-track"><span style={{ width: `${op.progress}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function PersonnelPage() {
  const roster = [
    { name: 'Sgt. L. Baines', role: 'Patrol Lead', status: 'Available', strength: 92 },
    { name: 'Cpl. I. Stone', role: 'Signals Technician', status: 'On Mission', strength: 78 },
    { name: 'Maj. R. Patel', role: 'Operations Officer', status: 'Available', strength: 96 },
    { name: 'Cpl. N. Flores', role: 'Medical Support', status: 'Standby', strength: 81 }
  ]

  return (
    <SectionCard title="Personnel status" aside="496 total">
      <div className="stack-list">
        {roster.map((member) => (
          <div key={member.name} className="detail-row">
            <div className="detail-head">
              <strong>{member.name}</strong>
              <span className={`small-tag ${member.status.toLowerCase().replace(/\s+/g, '-')}`}>{member.status}</span>
            </div>
            <div className="detail-meta">{member.role}</div>
            <div className="readiness-track"><span style={{ width: `${member.strength}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function UnitsPage() {
  const units = [
    { name: 'Alpha Recon', status: 'Ready', readiness: 88, location: 'North Ridge' },
    { name: 'Bravo Security', status: 'Patrolling', readiness: 76, location: 'East Gate' },
    { name: 'Charlie Logistics', status: 'Mobile', readiness: 81, location: 'Depot 2' },
    { name: 'Delta Engineering', status: 'Maintenance', readiness: 62, location: 'Central Yard' }
  ]

  return (
    <SectionCard title="Units readiness" aside="08 assigned">
      <div className="stack-list">
        {units.map((unit) => (
          <div key={unit.name} className="detail-row">
            <div className="detail-head">
              <strong>{unit.name}</strong>
              <span className={`small-tag ${unit.status.toLowerCase().replace(/\s+/g, '-')}`}>{unit.status}</span>
            </div>
            <div className="detail-meta">{unit.location}</div>
            <div className="readiness-track"><span style={{ width: `${unit.readiness}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function MissionsPage() {
  const missions = [
    { name: 'Route Protection', priority: 'High', progress: 74, due: '14:20Z' },
    { name: 'Intelligence Sweep', priority: 'Critical', progress: 63, due: '11:45Z' },
    { name: 'Supply Cycle', priority: 'Medium', progress: 86, due: '19:10Z' }
  ]

  return (
    <SectionCard title="Mission tracking" aside="03 open">
      <div className="stack-list">
        {missions.map((mission) => (
          <div key={mission.name} className="detail-row">
            <div className="detail-head">
              <strong>{mission.name}</strong>
              <span className={`small-tag ${mission.priority.toLowerCase()}`}>{mission.priority}</span>
            </div>
            <div className="detail-meta">Due {mission.due}</div>
            <div className="readiness-track"><span style={{ width: `${mission.progress}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function IntelligencePage() {
  const intel = [
    { title: 'Ridge movement', source: 'Outpost 12', severity: 'Critical', summary: 'Three signatures detected; perimeter watch increased.' },
    { title: 'Signal intercept', source: 'Comms Net', severity: 'Moderate', summary: 'Unusual burst traffic localized to sector east.' },
    { title: 'Weather risk', source: 'Forecast Cell', severity: 'Low', summary: 'Dust front may affect visibility after 17:00Z.' }
  ]

  return (
    <SectionCard title="Intelligence digest" aside="Live">
      <div className="stack-list">
        {intel.map((item) => (
          <div key={item.title} className="detail-row">
            <div className="detail-head">
              <strong>{item.title}</strong>
              <span className={`small-tag ${item.severity.toLowerCase()}`}>{item.severity}</span>
            </div>
            <div className="detail-meta">{item.source}</div>
            <div className="detail-copy">{item.summary}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function LocationsPage() {
  const locations = [
    { name: 'North Ridge', zone: 'Alpha', status: 'Secure', coords: 'N 42.118 / E 24.403' },
    { name: 'Central Corridor', zone: 'Bravo', status: 'Monitoring', coords: 'N 42.105 / E 24.422' },
    { name: 'South Approach', zone: 'Charlie', status: 'Alert', coords: 'N 42.091 / E 24.450' }
  ]

  return (
    <SectionCard title="Operational locations" aside="03 sectors">
      <div className="stack-list">
        {locations.map((loc) => (
          <div key={loc.name} className="detail-row">
            <div className="detail-head">
              <strong>{loc.name}</strong>
              <span className={`small-tag ${loc.status.toLowerCase().replace(/\s+/g, '-')}`}>{loc.status}</span>
            </div>
            <div className="detail-meta">{loc.zone} · {loc.coords}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function VehiclesPage() {
  const vehicles = [
    { name: 'M-107 Transport', status: 'Ready', fuel: 82, lane: 'Route 9' },
    { name: 'MRAP 12', status: 'In Field', fuel: 64, lane: 'North Ridge' },
    { name: 'Medical Evac', status: 'Standby', fuel: 91, lane: 'HQ' },
    { name: 'Utility ATV', status: 'Maintenance', fuel: 43, lane: 'Yard 2' }
  ]

  return (
    <SectionCard title="Vehicle readiness" aside="12 assets">
      <div className="stack-list">
        {vehicles.map((vehicle) => (
          <div key={vehicle.name} className="detail-row">
            <div className="detail-head">
              <strong>{vehicle.name}</strong>
              <span className={`small-tag ${vehicle.status.toLowerCase().replace(/\s+/g, '-')}`}>{vehicle.status}</span>
            </div>
            <div className="detail-meta">{vehicle.lane} · Fuel {vehicle.fuel}%</div>
            <div className="readiness-track"><span style={{ width: `${vehicle.fuel}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function EquipmentPage() {
  const equipment = [
    { name: 'Field Radios', status: 'Ready', level: 90 },
    { name: 'Thermal Sensors', status: 'Calibrated', level: 84 },
    { name: 'Power Units', status: 'Degraded', level: 58 },
    { name: 'Optics Kit', status: 'Ready', level: 93 }
  ]

  return (
    <SectionCard title="Equipment condition" aside="89% avail">
      <div className="stack-list">
        {equipment.map((item) => (
          <div key={item.name} className="detail-row">
            <div className="detail-head">
              <strong>{item.name}</strong>
              <span className={`small-tag ${item.status.toLowerCase().replace(/\s+/g, '-')}`}>{item.status}</span>
            </div>
            <div className="readiness-track"><span style={{ width: `${item.level}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function LogisticsPage() {
  const logistics = [
    { name: 'Water Reserve', stock: 77 },
    { name: 'Fuel Reserve', stock: 64 },
    { name: 'Ammunition', stock: 82 },
    { name: 'Medical Supplies', stock: 91 }
  ]

  return (
    <SectionCard title="Logistics overview" aside="74% reserve">
      <div className="stack-list">
        {logistics.map((item) => (
          <div key={item.name} className="detail-row">
            <div className="detail-head">
              <strong>{item.name}</strong>
              <span className="small-tag ready">{item.stock}%</span>
            </div>
            <div className="readiness-track"><span style={{ width: `${item.stock}%` }} /></div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function CommunicationsPage({
  messages = [],
  onSendMessage,
  draft = '',
  setDraft = () => {},
  channel = 'operations',
  setChannel = () => {},
  targetTeam = 'Bravo Team',
  setTargetTeam = () => {},
  chatConnected = false,
  teamActions = [],
  onSendCommand,
  commandDraft = '',
  setCommandDraft = () => {},
  commandTarget = 'Bravo Team',
  setCommandTarget = () => {},
  commandChannel = 'operations',
  setCommandChannel = () => {},
  commandPriority = 'high',
  setCommandPriority = () => {},
  onAcknowledgeAction = () => {}
}) {
  const links = [
    { name: 'HQ Backbone', status: 'Stable', latency: '32ms' },
    { name: 'North Relay', status: 'Aware', latency: '44ms' },
    { name: 'South Relay', status: 'Degraded', latency: '72ms' },
    { name: 'Encrypted Mesh', status: 'Secure', latency: '19ms' }
  ]

  const teams = [
    { name: 'Team A', status: 'ONLINE', readiness: '92%', posture: 'Patrol active' },
    { name: 'Team B', status: 'IN MISSION', readiness: '79%', posture: 'Ridge hold' },
    { name: 'Logistics', status: 'READY', readiness: '88%', posture: 'Convoy queued' },
    { name: 'Intel Cell', status: 'MONITORING', readiness: '95%', posture: 'Signals live' }
  ]

  return (
    <div className="stack-list">
      <SectionCard title="Communications" aside={chatConnected ? 'Live relay' : 'Offline'}>
        <div className="stack-list">
          {links.map((link) => (
            <div key={link.name} className="detail-row">
              <div className="detail-head">
                <strong>{link.name}</strong>
                <span className={`small-tag ${link.status.toLowerCase().replace(/\s+/g, '-')}`}>{link.status}</span>
              </div>
              <div className="detail-meta">Latency {link.latency}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Field teams" aside="2 active">
        <div className="team-grid">
          {teams.map((team) => (
            <div key={team.name} className="team-card">
              <div className="team-header">
                <strong>{team.name}</strong>
                <span className={`small-tag ${team.status === 'ONLINE' || team.status === 'READY' ? 'ready' : 'warning'}`}>
                  {team.status}
                </span>
              </div>
              <div className="team-readiness">Readiness {team.readiness}</div>
              <div className="readiness-track"><span style={{ width: team.readiness.replace('%', '') + '%' }} /></div>
              <div className="team-posture">{team.posture}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Command queue" aside="Live actions">
        <div className="command-queue">
          {teamActions.length ? teamActions.map((action) => (
            <div key={action.id} className="command-item">
              <div className="command-head">
                <div>
                  <strong>{action.team}</strong>
                  <span>{action.channel}</span>
                </div>
                <span className={`small-tag ${action.status === 'acknowledged' ? 'ready' : 'warning'}`}>
                  {action.status}
                </span>
              </div>
              <div className="command-text">{action.action}</div>
              <div className="command-foot">
                <span>{action.priority}</span>
                <span>{action.timestamp}</span>
              </div>
              {action.status !== 'acknowledged' && (
                <button className="small-button" onClick={() => onAcknowledgeAction(action.id)}>
                  Acknowledge
                </button>
              )}
            </div>
          )) : <div className="empty-state">No active commands queued.</div>}
        </div>

        <div className="chat-composer command-composer">
          <div className="chat-controls">
            <select value={commandTarget} onChange={(event) => setCommandTarget(event.target.value)}>
              <option value="Bravo Team">Bravo Team</option>
              <option value="Charlie Team">Charlie Team</option>
              <option value="Logistics">Logistics</option>
              <option value="Intel Cell">Intel Cell</option>
            </select>
            <select value={commandChannel} onChange={(event) => setCommandChannel(event.target.value)}>
              <option value="operations">Operations</option>
              <option value="intelligence">Intelligence</option>
              <option value="logistics">Logistics</option>
            </select>
            <select value={commandPriority} onChange={(event) => setCommandPriority(event.target.value)}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <textarea
            value={commandDraft}
            onChange={(event) => setCommandDraft(event.target.value)}
            placeholder="Issue a new command to the field team..."
            rows={3}
          />

          <button className="primary-button" onClick={onSendCommand}>
            Dispatch order
          </button>
        </div>
      </SectionCard>

      <SectionCard title="Team message relay" aside="Operations net">
        <div className="chat-panel">
          <div className="chat-header">
            <div>
              <span className="panel-kicker">Live channel</span>
              <strong>{channel}</strong>
            </div>
            <span className={`small-tag ${chatConnected ? 'ready' : 'warning'}`}>
              {chatConnected ? 'Connected' : 'Reconnecting'}
            </span>
          </div>

          <div className="chat-matrix">
            {messages.map((entry) => (
              <div
                key={entry.id}
                className={`chat-message ${entry.fromTeam === 'Alpha Team' ? 'me' : 'them'}`}
              >
                <div className="chat-meta-row">
                  <strong>{entry.fromTeam}</strong>
                  <span>{entry.timestamp}</span>
                </div>
                <div className="chat-priority">{entry.priority}</div>
                <div className="chat-copy">{entry.message}</div>
                <div className="chat-to">To: {entry.toTeam}</div>
              </div>
            ))}
          </div>

          <div className="chat-composer">
            <div className="chat-controls">
              <select value={channel} onChange={(event) => setChannel(event.target.value)}>
                <option value="operations">Operations</option>
                <option value="intelligence">Intelligence</option>
                <option value="logistics">Logistics</option>
              </select>
              <select value={targetTeam} onChange={(event) => setTargetTeam(event.target.value)}>
                <option value="Bravo Team">Bravo Team</option>
                <option value="Charlie Team">Charlie Team</option>
                <option value="All Teams">All Teams</option>
              </select>
            </div>

            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Transmit a message to the other team..."
              rows={3}
            />

            <button className="primary-button" onClick={onSendMessage}>
              Send command
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

export function ReportsPage() {
  const reports = [
    { name: 'Daily SITREP', updated: '08:50Z' },
    { name: 'Supply Audit', updated: '07:40Z' },
    { name: 'Intelligence Brief', updated: '06:15Z' }
  ]

  return (
    <SectionCard title="Reports" aside="03 files">
      <div className="stack-list">
        {reports.map((report) => (
          <div key={report.name} className="detail-row">
            <div className="detail-head">
              <strong>{report.name}</strong>
              <span className="small-tag ready">Filed</span>
            </div>
            <div className="detail-meta">Updated {report.updated}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

export function SettingsPage() {
  const settings = [
    { name: 'Secure Link', value: 'Connected' },
    { name: 'Mesh Key Rotation', value: '7 days' },
    { name: 'Relay Port', value: '5000' },
    { name: 'Operator Role', value: 'Commander' }
  ]

  return (
    <SectionCard title="System settings" aside="Protected">
      <div className="stack-list">
        {settings.map((setting) => (
          <div key={setting.name} className="detail-row">
            <div className="detail-head">
              <strong>{setting.name}</strong>
              <span className="small-tag ready">{setting.value}</span>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
