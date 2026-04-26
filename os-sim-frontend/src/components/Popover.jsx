export default function Popover({ title, explanation, onClose }) {
  if (!title) return null;

  return (
    <div style={{
      position: 'absolute', top: '20px', left: '340px', width: '320px',
      backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(12px)',
      borderRadius: '16px', padding: '24px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      zIndex: 50, fontFamily: 'inherit'
    }}>
      <h3 style={{ margin: '0 0 12px 0', color: '#0f172a', fontSize: '18px', fontWeight: '800' }}>{title}</h3>
      <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.6' }}>{explanation}</p>
      <button onClick={onClose} style={{
        marginTop: '16px', width: '100%', padding: '8px', borderRadius: '8px',
        border: 'none', backgroundColor: '#3b82f6', color: 'white', fontWeight: 'bold', cursor: 'pointer'
      }}>Dismiss</button>
    </div>
  );
}