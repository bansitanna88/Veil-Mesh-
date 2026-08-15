import React from 'react'

export default function Reports({ alerts }) {
  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(alerts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `sitrep_mesh_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="card" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: '600' }}>Mission Telemetry SITREPs</h3>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Export decrypted packets for debriefing</div>
        </div>
        <button
          onClick={exportJSON}
          className="btn"
          style={{ padding: '6px 12px', background: 'var(--accent-primary)', color: 'var(--brand-navy)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '12px' }}
        >
          Download JSON SITREP
        </button>
      </div>

      <pre style={{ background: 'var(--bg-subtle)', padding: '12px', fontSize: '11px', borderRadius: 'var(--radius-sm)', overflowX: 'auto', maxHeight: '350px' }}>
        {JSON.stringify(alerts.slice(0, 5), null, 2)}
      </pre>
    </div>
  )
}
