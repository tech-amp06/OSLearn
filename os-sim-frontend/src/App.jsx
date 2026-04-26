import React, { useState, useEffect, useCallback } from 'react';
import ReactFlow, { Background, Controls, addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import 'reactflow/dist/style.css';

import Sidebar from './components/Sidebar';
import TerminalLogger from './components/TerminalLogger';
import Popover from './components/Popover';
import { WriteModal, ReadModal } from './components/IOModals';
import * as api from './api/osApi';

const getMemAddr = () => `0x${Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase()}`;

export default function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [popover, setPopover] = useState({ title: '', explanation: '' });
  const [isWriteModalOpen, setWriteModalOpen] = useState(false);
  const [isReadModalOpen, setReadModalOpen] = useState(false);

  const addLog = (msg) => setLogs((prev) => [...prev, `[KERNEL]: ${msg}`]);
  const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onNodeClick = (_, node) => setSelectedNodeId(node.id);

  // --- CORE SYSTEM LOGIC ---

  const bootSequence = async () => {
    try {
      const res = await api.getRootPid();
      const pid = res.data.pid;

      setNodes([
        {
          id: 'FS',
          data: { label: 'DISK_ARRAY_PRIMARY' },
          position: { x: 950, y: 250 },
          style: { border: '2px solid #f472b6', color: '#f472b6', backgroundColor: '#0f172a', padding: '20px' }
        },
        {
          id: pid.toString(),
          data: { label: <div>CORE_INIT [PID: {pid}]<div style={{ fontSize: '9px', opacity: 0.5 }}>ADDR: {getMemAddr()}</div></div> },
          position: { x: 450, y: 50 },
          className: 'running-node'
        }
      ]);
      addLog(`SYSTEM_BOOT_SUCCESS. INIT_PID: ${pid}`);
    } catch (err) {
      addLog("CRITICAL_FAULT: KERNEL_UNREACHABLE");
    }
  };

  useEffect(() => {
    // Start the system
    bootSequence();

    // The Heartbeat: Sync with Backend every 3 seconds to update states
    const heartbeat = setInterval(async () => {
      try {
        const res = await api.syncSystem();
        const backendProcs = res.data.processes;

        setNodes((nds) => nds.map(node => {
          if (node.id === 'FS') return node;
          const liveData = backendProcs.find(p => p.pid.toString() === node.id);

          // Update visual state if process turned into a Zombie in the background
          if (liveData && liveData.state === 'ZOMBIE' && node.className !== 'zombie-node') {
            addLog(`SIGNAL_DETECTED: PID_${node.id} entered ZOMBIE state.`);
            return {
              ...node,
              className: 'zombie-node',
              data: { ...node.data, label: `ZOMBIE_STATE [PID: ${node.id}]` }
            };
          }
          return node;
        }));
      } catch (err) {
        // Silent fail for heartbeat to prevent log spam
      }
    }, 3000);

    return () => clearInterval(heartbeat);
  }, []);

  // --- HANDLERS ---

  const handleFork = async () => {
    if (!selectedNodeId || selectedNodeId === 'FS') return addLog("ERR: INVALID_PARENT_REF");
    try {
      const res = await api.forkProcess(parseInt(selectedNodeId));
      const childPid = res.data.childPid;
      const parent = nodes.find(n => n.id === selectedNodeId);

      const newNode = {
        id: childPid.toString(),
        data: { label: <div>CHILD_PROC [PID: {childPid}]<div style={{ fontSize: '9px', opacity: 0.5 }}>ADDR: {getMemAddr()}</div></div> },
        position: { x: parent.position.x + (Math.random() * 140 - 70), y: parent.position.y + 130 },
        className: 'running-node'
      };

      setNodes(nds => nds.concat(newNode));
      setEdges(eds => addEdge({
        id: `e${selectedNodeId}-${childPid}`,
        source: selectedNodeId,
        target: childPid.toString(),
        animated: true,
        style: { stroke: '#22d3ee' }
      }, eds));

      addLog(`fork(): Generated Child PID ${childPid}`);
    } catch (err) { addLog("ERR: FORK_FAILED"); }
  };

  const handleKill = async () => {
    if (!selectedNodeId || selectedNodeId === 'FS') return addLog("ERR: NULL_TARGET");
    try {
      await api.killProcess(parseInt(selectedNodeId));
      setNodes(nds => nds.map(n => n.id === selectedNodeId ? {
        ...n,
        className: 'zombie-node',
        data: { label: `ZOMBIE_STATE [PID: ${n.id}]` }
      } : n));

      addLog(`kill(): PID ${selectedNodeId} terminated. Status: ZOMBIE.`);
      setPopover({
        title: "Process Termination",
        explanation: "Process is dead but remains in the table. This is a Zombie until the parent reaps it via wait()."
      });
    } catch (err) { addLog("ERR: KILL_FAILED"); }
  };

  const handleReadSubmit = async (filename) => {
    try {
      const res = await api.readFile(parseInt(selectedNodeId), filename);
      const ioId = `io-${Date.now()}`;

      // Visual feedback: Data packet flows from Disk to Process
      setEdges(eds => [...eds, {
        id: ioId,
        source: 'FS',
        target: selectedNodeId,
        className: 'edge-packet'
      }]);

      setTimeout(() => setEdges(eds => eds.filter(e => e.id !== ioId)), 3000);
      addLog(`read(): Data fetched from ${filename}`);
      return res.data.content;
    } catch (err) {
      addLog("ERR: READ_FAILED");
      return null;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <Sidebar
        onFork={handleFork}
        onKill={handleKill}
        onReadClick={() => (selectedNodeId && selectedNodeId !== 'FS') ? setReadModalOpen(true) : addLog("ERR: SELECT_PROCESS_FOR_IO")}
        onWriteClick={() => (selectedNodeId && selectedNodeId !== 'FS') ? setWriteModalOpen(true) : addLog("ERR: SELECT_PROCESS_FOR_IO")}
      />

      <ReadModal isOpen={isReadModalOpen} onClose={() => setReadModalOpen(false)} onRead={handleReadSubmit} />

      <WriteModal
        isOpen={isWriteModalOpen}
        onClose={() => setWriteModalOpen(false)}
        onSubmit={async (f, c) => {
          await api.writeFile(parseInt(selectedNodeId), f, c);
          setWriteModalOpen(false);
          addLog(`write(): Commit to ${f}`);
        }}
      />

      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <Popover
          title={popover.title}
          explanation={popover.explanation}
          onClose={() => setPopover({ title: '', explanation: '' })}
        />

        <div style={{ flex: 1 }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
          >
            <Background color="#1e293b" gap={20} variant="lines" />
            <Controls style={{ backgroundColor: '#1e293b', fill: '#fff', border: '1px solid #334155' }} />
          </ReactFlow>
        </div>

        <TerminalLogger logs={logs} />
      </div>
    </div>
  );
}