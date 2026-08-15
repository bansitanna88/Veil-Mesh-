import React, { useState } from 'react'
import { IconShield } from '../../components/common/Icons'

export default function Login({ onLogin, onGoRegister, onGoForgot }) {
  const [email, setEmail] = useState('a.nair@defense.mesh.local');
  const [password, setPassword] = useState('TacticalKey2026!');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password) {
      setError('Tactical passphrase is required.');
      return;
    }
    onLogin();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
      <div className="card" style={{ width: '360px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <div style={{ background: 'var(--brand-navy)', color: '#fff', padding: '6px', borderRadius: '8px' }}>
            <IconShield />
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '14px' }}>VEIL-MESH Console</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Tactical Situational Awareness</div>
          </div>
        </div>

        {error && (
          <div style={{ background: 'var(--accent-threat-bg)', color: 'var(--accent-threat)', padding: '8px', fontSize: '11px', marginBottom: '10px', borderRadius: 'var(--radius-sm)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', marginBottom: '4px' }}>Callsign / Identity</label>
            <input
              className="input"
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={{ fontSize: '11px', fontWeight: '500' }}>Passphrase</label>
              <button type="button" onClick={onGoForgot} style={{ border: 'none', background: 'none', color: 'var(--brand-blue)', fontSize: '11px', cursor: 'pointer' }}>
                Forgot?
              </button>
            </div>
            <input
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '10px', marginTop: '6px' }}
          >
            Authenticate Terminal
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '11px', color: 'var(--text-secondary)' }}>
          Provision new unit?{' '}
          <button onClick={onGoRegister} style={{ border: 'none', background: 'none', color: 'var(--brand-blue)', cursor: 'pointer', fontWeight: '500' }}>
            Register node
          </button>
        </div>
      </div>
    </div>
  )
}
