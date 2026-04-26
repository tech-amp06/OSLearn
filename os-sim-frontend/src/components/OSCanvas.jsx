// src/components/OSCanvas.jsx
import React from 'react';
import ReactFlow, { Background, Controls } from 'reactflow';

export default function OSCanvas({ nodes, edges, onNodesChange, onEdgesChange, onNodeClick }) {
    return (
        <div style={{ flex: 1, backgroundColor: '#050505', position: 'relative' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={onNodeClick}
                fitView
            >
                {/* Custom grid color for the hacker aesthetic */}
                <Background color="#1e293b" gap={25} variant="lines" />
                <Controls style={{ backgroundColor: '#111', border: '1px solid #00f2ff' }} />
            </ReactFlow>
        </div>
    );
}