import React, { useState, useEffect } from 'react';
import * as api from '../api/osApi';

// Professional System Theme
const THEME = {
    overlay: 'rgba(15, 23, 42, 0.8)', // Deep slate overlay
    glass: 'rgba(255, 255, 255, 0.95)',
    border: '#e2e8f0',
    text: '#0f172a',
    subtext: '#64748b',
    primary: '#0ea5e9',
    secondary: '#0284c7',
    shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
};

const modalOverlay = {
    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: THEME.overlay, zIndex: 100, display: 'flex',
    justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)'
};

const modalBox = {
    backgroundColor: THEME.glass, padding: '32px', borderRadius: '16px',
    width: '440px', display: 'flex', flexDirection: 'column', gap: '20px',
    fontFamily: 'inherit', boxShadow: THEME.shadow, border: `1px solid ${THEME.border}`
};

const inputStyle = {
    padding: '12px', borderRadius: '8px', border: `1px solid ${THEME.border}`,
    fontSize: '14px', outline: 'none', transition: 'border-color 0.2s'
};

const btnBase = {
    padding: '10px 20px', cursor: 'pointer', borderRadius: '8px',
    fontWeight: '600', fontSize: '14px', border: 'none', transition: 'all 0.2s'
};

export function WriteModal({ isOpen, onClose, onSubmit }) {
    const [filename, setFilename] = useState('');
    const [content, setContent] = useState('');

    if (!isOpen) return null;

    return (
        <div style={modalOverlay}>
            <div style={modalBox}>
                <div style={{ borderBottom: `1px solid ${THEME.border}`, paddingBottom: '12px' }}>
                    <h3 style={{ margin: 0, color: THEME.text }}>sys_write()</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: THEME.subtext }}>Save data to persistent storage</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: THEME.text }}>FILENAME</label>
                    <input
                        style={inputStyle}
                        placeholder="e.g., kernel_logs.txt"
                        value={filename}
                        onChange={(e) => setFilename(e.target.value)}
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: THEME.text }}>BUFFER CONTENT</label>
                    <textarea
                        style={{ ...inputStyle, height: '120px', resize: 'none', fontFamily: 'monospace' }}
                        placeholder="Type data to write..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <button onClick={onClose} style={{ ...btnBase, backgroundColor: 'transparent', color: THEME.subtext }}>Cancel</button>
                    <button
                        onClick={() => onSubmit(filename, content)}
                        style={{ ...btnBase, backgroundColor: THEME.primary, color: 'white' }}
                    >
                        Commit to Disk
                    </button>
                </div>
            </div>
        </div>
    );
}

export function ReadModal({ isOpen, onClose, onRead }) {
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState('');
    const [fileContent, setFileContent] = useState(null);

    useEffect(() => {
        if (isOpen) {
            api.listFiles().then(res => {
                setFiles(res.data.files);
                setFileContent(null);
                setSelectedFile('');
            });
        }
    }, [isOpen]);

    const handleRead = async () => {
        if (!selectedFile) return;
        const result = await onRead(selectedFile);
        if (result) setFileContent(result);
    };

    if (!isOpen) return null;

    return (
        <div style={modalOverlay}>
            <div style={modalBox}>
                <div style={{ borderBottom: `1px solid ${THEME.border}`, paddingBottom: '12px' }}>
                    <h3 style={{ margin: 0, color: THEME.text }}>sys_read()</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: THEME.subtext }}>Load data from disk to process memory</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: THEME.text }}>SELECT SOURCE FILE</label>
                    <select style={inputStyle} value={selectedFile} onChange={(e) => setSelectedFile(e.target.value)}>
                        <option value="">-- Virtual Disk Explorer --</option>
                        {files.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                </div>

                {fileContent && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: THEME.text }}>MEMORY DATA</label>
                        <div style={{
                            padding: '16px', backgroundColor: '#f8fafc', border: `1px solid ${THEME.border}`,
                            borderRadius: '8px', fontFamily: '"Fira Code", monospace',
                            fontSize: '13px', whiteSpace: 'pre-wrap', maxHeight: '150px', overflowY: 'auto'
                        }}>
                            {fileContent}
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <button onClick={onClose} style={{ ...btnBase, backgroundColor: 'transparent', color: THEME.subtext }}>
                        {fileContent ? 'Finish' : 'Cancel'}
                    </button>
                    {!fileContent && (
                        <button
                            onClick={handleRead}
                            style={{ ...btnBase, backgroundColor: THEME.secondary, color: 'white' }}
                        >
                            Read Buffer
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}