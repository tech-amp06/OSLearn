import React, { useState, useEffect } from 'react';
import * as api from '../api/osApi';

const modalOverlay = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center' };
const modalBox = { backgroundColor: 'white', padding: '24px', borderRadius: '8px', width: '400px', display: 'flex', flexDirection: 'column', gap: '16px', fontFamily: 'system-ui' };
const inputStyle = { padding: '8px', borderRadius: '4px', border: '1px solid #ccc' };

export function WriteModal({ isOpen, onClose, onSubmit }) {
    const [filename, setFilename] = useState('');
    const [content, setContent] = useState('');

    if (!isOpen) return null;

    return (
        <div style={modalOverlay}>
            <div style={modalBox}>
                <h3 style={{ margin: 0 }}>write() - Save File</h3>
                <input style={inputStyle} placeholder="Filename (e.g., config.txt)" value={filename} onChange={(e) => setFilename(e.target.value)} />
                <textarea style={{ ...inputStyle, height: '100px' }} placeholder="File contents..." value={content} onChange={(e) => setContent(e.target.value)} />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={onClose} style={{ padding: '8px 16px', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={() => onSubmit(filename, content)} style={{ padding: '8px 16px', background: '#0ea5e9', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save to Disk</button>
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
                <h3 style={{ margin: 0 }}>read() - Open File</h3>
                <select style={inputStyle} value={selectedFile} onChange={(e) => setSelectedFile(e.target.value)}>
                    <option value="">-- Select a file --</option>
                    {files.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                
                {fileContent && (
                    <div style={{ padding: '10px', backgroundColor: '#f1f5f9', borderRadius: '4px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                        {fileContent}
                    </div>
                )}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={onClose} style={{ padding: '8px 16px', cursor: 'pointer' }}>Close</button>
                    {!fileContent && <button onClick={handleRead} style={{ padding: '8px 16px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Read</button>}
                </div>
            </div>
        </div>
    );
}