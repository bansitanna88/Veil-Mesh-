import React from 'react'

export default function Topology({ nodes }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>Gossip Mesh Node Map</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Zero-infrastructure peer grid. Messages hop node-to-node until reaching the bridge without fixed routing tables[cite: 1, 2].
        </p>

        <div style={{ height: '220px', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-sm)', position: 'relative', background: 'var(--bg-main)' }}>
          {nodes.map(n => (
            <div
              key={n.id}
              style={{
                position: 'absolute',
                left: `${n.x}%`,
                top: `${n.y}%`,
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: n.status === 'online' ? 'var(--accent-safe)' : (n.status === 'degraded' ? 'var(--accent-warn)' : 'var(--accent-threat)'),
                border: '2px solid #fff'
              }} />
              <span style={{ fontSize: '10px', fontWeight: '600', color: 'var(--text-secondary)', marginTop: '2px' }}>{n.id}</span>
            </div>
          ))}
        </div>
      </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        {nodes.map(n => (
          <div key={n.id} className="card" style={{ padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: '600' }}>{n.id}</span>
              <span style={{ fontSize: '11px', color: n.status === 'online' ? 'var(--accent-safe)' : (n.status === 'degraded' ? 'var(--accent-warn)' : 'var(--accent-threat)') }}>● {n.status}</span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Role: {n.role}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Socket: {n.ip} | Battery: {n.battery}%</div>
          </div>
        ))}
      </div>
    </div>
  )
}
