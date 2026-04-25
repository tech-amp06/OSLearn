import React from 'react';

export default function Sidebar({ onFork, onExec, onKill, onWait, onPipe, onWriteClick, onReadClick }) {
  return (
    <div style={{
      width: '260px', backgroundColor: '#ffffff', borderRight: '1px solid #e2e8f0',
      padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px',
      boxShadow: '2px 0 10px rgba(0,0,0,0.05)', zIndex: 10
    }}>
      <h2 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>OS Simulator</h2>
      <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 20px 0' }}>
        Select a node, then trigger a system call.
      </p>
      
      <button onClick={onFork} style={btnStyle('#3b82f6')}>fork()</button>
      <button onClick={onExec} style={btnStyle('#8b5cf6')}>exec()</button>
      <button onClick={onKill} style={btnStyle('#ef4444')}>kill() / exit()</button>
      <button onClick={onWait} style={btnStyle('#f59e0b')}>wait()</button>
      <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '10px 0' }} />
      <button onClick={onPipe} style={btnStyle('#14b8a6')}>pipe()</button>
      <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '10px 0' }} />
      <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>FILE I/O</p>
      <button onClick={onWriteClick} style={btnStyle('#0ea5e9')}>write()</button>
      <button onClick={onReadClick} style={btnStyle('#0284c7')}>read()</button>
    </div>
  );
}

const btnStyle = (bgColor) => ({
  padding: '12px', fontSize: '15px', cursor: 'pointer', fontWeight: '600',
  backgroundColor: bgColor, color: 'white', border: 'none', borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)', transition: 'transform 0.1s'
});