import React from 'react'

export default function Tasks({ tasks, onToggleStatus }) {
  return (
    <div className="card" style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>Field Squad Tasks</h3>
      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Assignments and node maintenance tracking.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {tasks.map(t => (
            <div key={t.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px' }}>
            <div>
              <div style={{ fontWeight: '600', fontSize: '13px' }}>{t.title}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                ID: {t.id} | Assignee: {t.assignee} | Due: {t.due} | Priority: <strong>{t.priority}</strong>
              </div>
            </div>
            <button
              onClick={() => onToggleStatus(t.id)}
                style={{
                padding: '4px 10px',
                border: '1px solid var(--border-strong)',
                background: t.status === 'Completed' ? 'var(--accent-safe-bg)' : 'var(--bg-surface)',
                color: t.status === 'Completed' ? 'var(--accent-positive)' : 'var(--text-primary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '11px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              {t.status}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
