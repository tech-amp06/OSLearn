import React from 'react';

export default function Popover({ title, explanation, onClose }) {
  if (!title) return null;

  return (
    <div style={{
      position: 'absolute', top: '20px', right: '20px', width: '300px',
      backgroundColor: '#ffffff', borderRadius: '8px', padding: '16px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)', borderLeft: '4px solid #3b82f6',
      zIndex: 50, fontFamily: 'system-ui'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '16px' }}>{title}</h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#64748b' }}>✖</button>
      </div>
      <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>
        {explanation}
      </p>
    </div>
  );
}