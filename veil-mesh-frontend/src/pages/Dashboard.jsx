import React from 'react'

const stats = [
  { label: 'Mission Readiness', value: '82%', detail: '+4.2% over 6h', tone: 'olive' },
  { label: 'Active Operations', value: '14', detail: '3 priority taskings', tone: 'sand' },
  { label: 'Personnel Available', value: '496', detail: '91% deployable', tone: 'steel' },
  { label: 'Supply Reserve', value: '74%', detail: '12.8k units on hand', tone: 'khaki' }
]

const timeline = [68, 74, 72, 80, 88, 84, 93]

const mapMarkers = [
  { id: 'A-4', x: '18%', y: '26%', status: 'success', label: 'Alpha' },
  { id: 'B-7', x: '36%', y: '40%', status: 'warning', label: 'Bravo' },
  { id: 'C-2', x: '58%', y: '34%', status: 'success', label: 'Charlie' },
  { id: 'D-9', x: '70%', y: '68%', status: 'danger', label: 'Delta' },
  { id: 'HQ', x: '49%', y: '58%', status: 'info', label: 'HQ' }
]

const alerts = [
  { title: 'Route breach alert', tag: 'Critical', time: '08:41Z', detail: 'Ridge checkpoint 3 has hostile movement within 400m' },
  { title: 'Supply convoy status', tag: 'Warning', time: '08:32Z', detail: 'Route CH-12 reduced to 62% pace due to terrain delays' },
  { title: 'Comms integrity', tag: 'Stable', time: '08:16Z', detail: 'Encrypted relay from north sector above SLA threshold' }
]

const unitReadiness = [
  { name: 'Personnel', value: 87 },
  { name: 'Vehicles', value: 76 },
  { name: 'Equipment', value: 82 },
  { name: 'Comms', value: 91 }
]

const events = [
  'Route Kilo reset and perimeter sweep completed',
  'Battery resupply delivery confirmed at Forward Depot 2',
  'Sector Bravo sensor grid synchronized with HQ telemetry',
  'Medical team repositioned to extraction point North 3'
]

export default function Dashboard({ activeTab, alerts: alertData, searchQuery, currentTime, wsConnected }) {
  const sectionName =
    activeTab === 'command' ? 'Command Center' :
    activeTab.charAt(0).toUpperCase() + activeTab.slice(1)

  const filteredAlerts = alertData.length === 0 ? [] : alertData

  return (
    <div className="dashboard-shell">
      <div className="dashboard-header">
        <div>
          <div className="section-kicker">Operational status</div>
          <h1>{sectionName}</h1>
        </div>
        <div className="dashboard-status-row">
          <div className={`status-pill ${wsConnected ? 'online' : 'degraded'}`}>
            <span className="status-dot" />
            {wsConnected ? 'Network stable' : 'Signal degraded'}
          </div>
          <div className="status-pill muted">
            Last sync: {currentTime.toLocaleTimeString('en-GB', { hour12: false, timeZone: 'UTC' })}Z
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        {stats.map((item) => (
          <div key={item.label} className="metric-card panel">
            <div className="metric-header">
              <span>{item.label}</span>
              <span className={`metric-tone ${item.tone}`} />
            </div>
            <div className="metric-value">{item.value}</div>
            <div className="metric-detail">{item.detail}</div>
          </div>
        ))}
      </div>

      <div className="primary-grid">
        <div className="panel map-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Geospatial overview</div>
              <h3>Operational map</h3>
            </div>
            <div className="map-controls">
              <button type="button">Terrain</button>
              <button type="button">Zones</button>
              <button type="button">Routes</button>
            </div>
          </div>

          <div className="map-canvas">
            <div className="map-zone north">North Sector</div>
            <div className="map-zone central">Central Corridor</div>
            <div className="map-zone south">South Approach</div>
            <div className="map-route route-one" />
            <div className="map-route route-two" />
            <div className="map-route route-three" />

            {mapMarkers.map((marker) => (
              <div
                key={marker.id}
                className={`marker ${marker.status}`}
                style={{ left: marker.x, top: marker.y }}
              >
                <span className="marker-dot" />
                <span className="marker-label">{marker.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel side-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Priority watch</div>
              <h3>Alerts</h3>
            </div>
            <button type="button" className="small-button">Acknowledge all</button>
          </div>

          <div className="alert-stack">
            {filteredAlerts.length === 0 ? (
              <div className="empty-state">
                No matching incidents. Search filter is clear of operational alerts.
              </div>
            ) : (
              filteredAlerts.map((item) => (
                <div key={item.id} className={`alert-item ${item.severity}`}>
                  <div className="alert-head">
                    <span className="alert-title">{item.label}</span>
                    <span className="alert-tag">{item.severity}</span>
                  </div>
                  <div className="alert-meta">{item.source} · {item.time}</div>
                  <div className="alert-detail">{item.detail}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="secondary-grid">
        <div className="panel chart-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Operational tempo</div>
              <h3>Activity over time</h3>
            </div>
            <span className="trend positive">+18.4%</span>
          </div>

          <div className="chart-bars" aria-label="Operational activity chart">
            {timeline.map((value, index) => (
              <div key={index} className="bar-wrap">
                <span className="bar" style={{ height: `${value}%` }} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel readiness-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Readiness spread</div>
              <h3>Unit readiness</h3>
            </div>
            <span className="trend neutral">82% avg</span>
          </div>

          <div className="readiness-list">
            {unitReadiness.map((unit) => (
              <div key={unit.name} className="readiness-row">
                <div className="readiness-labels">
                  <span>{unit.name}</span>
                  <span>{unit.value}%</span>
                </div>
                <div className="readiness-track">
                  <span style={{ width: `${unit.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lower-grid">
        <div className="panel feature-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Command log</div>
              <h3>Recent activity</h3>
            </div>
          </div>

          <ul className="event-list">
            {events.map((event, index) => (
              <li key={index}>
                <span className="event-bullet" />
                <span>{event}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel feature-panel">
          <div className="panel-title-row">
            <div>
              <div className="panel-kicker">Mission sequencing</div>
              <h3>Operational priorities</h3>
            </div>
          </div>

          <div className="priority-list">
            <div className="priority-item">
              <div className="priority-name">Perimeter protection</div>
              <div className="priority-times">74% complete</div>
              <div className="priority-track"><span style={{ width: '74%' }} /></div>
            </div>
            <div className="priority-item">
              <div className="priority-name">Convoy escort</div>
              <div className="priority-times">58% complete</div>
              <div className="priority-track"><span style={{ width: '58%' }} /></div>
            </div>
            <div className="priority-item">
              <div className="priority-name">Logistics replenishment</div>
              <div className="priority-times">89% complete</div>
              <div className="priority-track"><span style={{ width: '89%' }} /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
