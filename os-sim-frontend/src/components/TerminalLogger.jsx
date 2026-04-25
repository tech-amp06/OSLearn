import React from 'react';

export default function TerminalLogger({ logs }) {
  return (
    <div style={{
      position: 'absolute', bottom: 0, width: '100%', height: '180px', 
      backgroundColor: '#f8fafc', color: '#334155', padding: '16px', 
      borderTop: '2px solid #e2e8f0', overflowY: 'auto', 
      fontFamily: 'monospace', boxSizing: 'border-box', zIndex: 10
    }}>
      <h4 style={{ margin: '0 0 12px 0', color: '#0f172a' }}>System Activity Logs</h4>
      {logs.map((log, i) => (
        <div key={i} style={{ marginBottom: '6px' }}>{log}</div>
      ))}
    </div>
  );
}