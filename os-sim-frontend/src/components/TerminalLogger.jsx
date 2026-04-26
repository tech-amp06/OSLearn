// src/components/TerminalLogger.jsx
import React, { useEffect, useRef } from 'react';

export default function TerminalLogger({ logs }) {
  const scrollRef = useRef(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  return (
    <div style={{
      position: 'absolute', bottom: '20px', right: '20px', width: '450px', height: '220px',
      backgroundColor: 'rgba(0, 0, 0, 0.9)', color: '#39ff14', padding: '15px',
      borderRadius: '4px', border: '1px solid #39ff14', overflowY: 'auto',
      fontFamily: '"Fira Code", monospace', zIndex: 10,
      boxShadow: '0 0 15px rgba(57, 255, 20, 0.2)', textShadow: '0 0 2px #39ff14'
    }} ref={scrollRef}>
      <div style={{ borderBottom: '1px solid #39ff14', marginBottom: '10px', fontSize: '10px' }}>
        KERNEL_MONITOR_ACTIVE // STREAMING_DATA
      </div>
      {logs.map((log, i) => (
        <div key={i} style={{ marginBottom: '4px', fontSize: '12px' }}>
          {`[${new Date().toLocaleTimeString()}] > ${log}`}
        </div>
      ))}
    </div>
  );
}