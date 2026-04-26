import React, { useState } from 'react';

const COLORS = {
  // Midnight Slate palette for improved eye comfort
  bg: 'rgba(15, 23, 42, 0.95)',
  border: 'rgba(255, 255, 255, 0.1)',
  cyan: '#22d3ee',    // Soft Cyan
  magenta: '#f472b6', // Soft Magenta
  green: '#34d399',   // Soft Emerald
  text: '#f8fafc',
  subtext: '#94a3b8'
};

const SidebarButton = ({ onClick, color, children }) => {
  const [hover, setHover] = useState(false);

  return (
    <button
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
      style={{
        padding: '12px 16px',
        fontSize: '11px',
        cursor: 'pointer',
        fontWeight: '800',
        backgroundColor: hover ? `${color}15` : 'transparent',
        color: hover ? '#ffffff' : color,
        border: `1px solid ${hover ? color : COLORS.border}`,
        borderRadius: '2px',
        textAlign: 'left',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: hover ? `0 0 20px ${color}33` : 'none',
        // Angular "Cyber" corner for a technical game feel
        clipPath: 'polygon(0% 0%, 92% 0%, 100% 25%, 100% 100%, 0% 100%)',
        marginBottom: '10px',
        display: 'block',
        width: '100%',
        fontFamily: '"Fira Code", monospace',
        outline: 'none'
      }}
    >
      {children}
    </button>
  );
};

export default function Sidebar({ onFork, onExec, onKill, onWait, onPipe, onWriteClick, onReadClick }) {
  return (
    <div style={{
      width: '280px',
      height: '100vh',
      backgroundColor: COLORS.bg,
      backdropFilter: 'blur(12px)', // Professional glass effect
      padding: '48px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '32px',
      borderRight: `1px solid ${COLORS.border}`,
      boxSizing: 'border-box',
      zIndex: 20
    }}>
      <header>
        <h2 style={{
          margin: 0,
          color: '#ffffff',
          fontSize: '22px',
          fontWeight: '900',
          letterSpacing: '-0.02em',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ color: COLORS.cyan }}>SYSTEM</span>_OS
        </h2>
        <div style={{
          height: '2px',
          width: '40px',
          backgroundColor: COLORS.cyan,
          marginTop: '8px',
          boxShadow: `0 0 8px ${COLORS.cyan}`
        }} />
      </header>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={labelStyle}>PROCESS_CONTROL</p>
        <SidebarButton onClick={onFork} color={COLORS.cyan}>sys_fork()</SidebarButton>
        <SidebarButton onClick={onExec} color={COLORS.cyan}>sys_exec()</SidebarButton>
        <SidebarButton onClick={onKill} color={COLORS.magenta}>sys_kill()</SidebarButton>
        <SidebarButton onClick={onWait} color={COLORS.magenta}>sys_wait()</SidebarButton>
      </nav>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={labelStyle}>IO_RESOURCES</p>
        <SidebarButton onClick={onPipe} color={COLORS.green}>sys_pipe()</SidebarButton>
        <SidebarButton onClick={onWriteClick} color={COLORS.green}>sys_write()</SidebarButton>
        <SidebarButton onClick={onReadClick} color={COLORS.green}>sys_read()</SidebarButton>
      </nav>

      <footer style={{ marginTop: 'auto' }}>
        <div style={{
          padding: '12px',
          border: `1px solid ${COLORS.border}`,
          fontSize: '9px',
          color: COLORS.subtext,
          fontFamily: 'monospace',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Status: <span style={{ color: COLORS.green }}>Kernel_Active</span>
        </div>
      </footer>
    </div>
  );
}

const labelStyle = {
  fontSize: '10px',
  fontWeight: '900',
  color: COLORS.subtext,
  letterSpacing: '2px',
  marginBottom: '12px',
  opacity: 0.8
};