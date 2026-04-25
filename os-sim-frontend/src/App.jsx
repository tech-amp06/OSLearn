import React, { useState, useEffect, useCallback } from 'react';
import ReactFlow, { Background, Controls, addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import 'reactflow/dist/style.css';

import Sidebar from './components/Sidebar';
import TerminalLogger from './components/TerminalLogger';
import Popover from './components/Popover';
import { WriteModal, ReadModal } from './components/IOModals';
import * as api from './api/osApi';

const defaultNodeStyle = { 
  backgroundColor: '#ffffff', border: '2px solid #3b82f6', borderRadius: '8px', 
  padding: '12px', fontWeight: 'bold', color: '#1e293b', boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
};

const fsNode = {
  id: 'FS',
  data: { label: '🗄️ File System\n(Hard Drive)' },
  position: { x: 800, y: 150 }, // Positioned off to the right
  style: { backgroundColor: '#f8fafc', border: '3px solid #64748b', borderRadius: '12px', padding: '20px', color: '#334155', fontWeight: 'bold' },
  draggable: false,
};

const zombieNodeStyle = {
  backgroundColor: '#cbd5e1', border: '2px dashed #64748b', borderRadius: '8px', 
  padding: '12px', fontWeight: 'bold', color: '#475569', opacity: 0.8
};

export default function App() {
  const [nodes, setNodes] = useState([fsNode]);
  const [edges, setEdges] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [rootPid, setRootPid] = useState(null);
  
  // State for educational popover
  const [popover, setPopover] = useState({ title: '', explanation: '' });
  
  const [isWriteModalOpen, setWriteModalOpen] = useState(false);
  const [isReadModalOpen, setReadModalOpen] = useState(false);

  const addLog = (msg) => setLogs((prev) => [...prev, `> ${msg}`]);
  const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onNodeClick = (_, node) => setSelectedNodeId(node.id);

  useEffect(() => {
    api.getRootPid().then((res) => {
      const { pid } = res.data;
      setRootPid(pid.toString());
      setNodes([fsNode, {
        id: pid.toString(),
        data: { label: `Root Process\nPID: ${pid}` },
        position: { x: 400, y: 50 },
        style: { ...defaultNodeStyle, borderColor: '#10b981' }
      }]);
      addLog(`System initialized. Root PID: ${pid}`);
    });
  }, []);

  const handleFork = async () => {
    if (!selectedNodeId) return addLog("Error: Select a parent process!");
    try {
      const res = await api.forkProcess(parseInt(selectedNodeId));
      const { childPid } = res.data;

      const parentNode = nodes.find(n => n.id === selectedNodeId);
      const siblingCount = edges.filter(e => e.source === selectedNodeId).length;
      const newX = parentNode.position.x + (siblingCount * 180) - 90; 
      const newY = parentNode.position.y + 120;

      const newNode = {
        id: childPid.toString(),
        data: { label: `Process\nPID: ${childPid}` },
        position: { x: newX, y: newY },
        style: defaultNodeStyle
      };

      const newEdge = {
        id: `e${selectedNodeId}-${childPid}`, source: selectedNodeId, target: childPid.toString(),
        animated: true, style: { stroke: '#94a3b8', strokeWidth: 2 }
      };

      setNodes((nds) => nds.concat(newNode));
      setEdges((eds) => addEdge(newEdge, eds));
      addLog(`fork(): Parent ${selectedNodeId} created Child ${childPid}`);
      
      setPopover({
        title: "fork() Executed",
        explanation: "fork() creates a new child process by duplicating the parent. The child gets a brand new PID but initially shares the same code/execution context."
      });
    } catch (err) { addLog(`fork() failed`); }
  };

  const handleExec = async () => {
    if (!selectedNodeId) return addLog("Error: Select a process to exec()!");
    try {
      const newCmd = `program_${Math.floor(Math.random() * 1000)}.exe`;
      const res = await api.execProcess(parseInt(selectedNodeId), newCmd);
      
      setNodes((nds) => nds.map((n) => {
        if (n.id === selectedNodeId) {
          // Visually update the node to represent the new process image
          n.style = { ...n.style, backgroundColor: '#f3e8ff', borderColor: '#8b5cf6' };
          n.data = { label: `[ ${newCmd} ]\nPID: ${selectedNodeId}` };
        }
        return n;
      }));
      addLog(res.data.message);
    } catch (err) { 
      addLog(err.response?.data?.error || "exec() failed"); 
    }
    
    // Just add popover state at the end:
    setPopover({
        title: "exec() Executed",
        explanation: "exec() replaces the current process's memory space with a brand new program. Notice how the PID stays exactly the same, but the process 'image' (color/name) changes!"
    });
  };

  const handleKill = async () => {
    if (!selectedNodeId) return addLog("Error: Select a process to kill!");
    try {
      const res = await api.killProcess(parseInt(selectedNodeId));
      const { orphans, newParent } = res.data;
      
      // 1. Turn node into a Zombie
      setNodes((nds) => nds.map((n) => {
        if (n.id === selectedNodeId) {
          n.style = zombieNodeStyle;
          n.data = { label: `🧟 ZOMBIE\nPID: ${selectedNodeId}` };
        }
        return n;
      }));

      // 2. Adopt Orphans (Update edges to point to Root)
      if (orphans.length > 0) {
        setEdges((eds) => eds.map(e => {
           if (e.source === selectedNodeId) {
               return { ...e, id: `e${newParent}-${e.target}`, source: newParent.toString(), style: { stroke: '#10b981', strokeWidth: 2, strokeDasharray: '5,5' } };
           }
           return e;
        }));
      }

      addLog(`kill(): Process ${selectedNodeId} terminated. Orphans adopted: ${orphans.length}`);
      
      setPopover({
        title: "Process Killed (Zombie Created)",
        explanation: `The process is dead, but it has become a "Zombie" (remains in the process table) because its parent hasn't read its exit status yet. Also, any child processes it had were "Orphaned" and automatically adopted by the Root Process (Init).`
      });
      setSelectedNodeId(null);
    } catch (err) { addLog(err.response?.data?.error || "kill() failed"); }
  };

  const handleWait = async () => {
    if (!selectedNodeId) return addLog("Error: Select a parent process to call wait()!");
    try {
      const res = await api.waitProcess(parseInt(selectedNodeId));
      const { reapedZombies } = res.data;

      if (reapedZombies.length === 0) {
        addLog(`wait(): Process ${selectedNodeId} has no zombie children to reap.`);
        return;
      }

      // Remove the reaped zombie nodes and their edges from the canvas entirely
      setNodes((nds) => nds.filter((n) => !reapedZombies.includes(parseInt(n.id))));
      setEdges((eds) => eds.filter((e) => !reapedZombies.includes(parseInt(e.target))));

      addLog(`wait(): Parent ${selectedNodeId} reaped zombies: ${reapedZombies.join(', ')}`);
      
      setPopover({
        title: "wait() Executed (Zombies Reaped)",
        explanation: "wait() pauses the parent until a child finishes. By calling wait(), the parent successfully read the exit status of its dead children, completely removing them (reaping) from the system's process table."
      });
    } catch (err) { addLog("wait() failed"); }
  };

  const handlePipe = async () => {
    if (!selectedNodeId) return addLog("Error: Select a child process to establish a pipe!");
    
    try {
      const res = await api.pipeProcess(parseInt(selectedNodeId));
      const { targetPid, message } = res.data;

      // Visually update the edge connecting the child and parent into a glowing pipeline
      setEdges((eds) => eds.map((e) => {
        if (
          (e.source === targetPid.toString() && e.target === selectedNodeId.toString()) ||
          (e.target === targetPid.toString() && e.source === selectedNodeId.toString())
        ) {
          return { 
            ...e, 
            animated: true, 
            label: 'IPC Data Stream',
            labelStyle: { fill: '#0f766e', fontWeight: 700, fontSize: 12, fontFamily: 'system-ui' },
            labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 },
            labelBgPadding: [8, 4],
            labelBgBorderRadius: 4,
            // --- NEW LABEL PROPERTIES END HERE ---
            style: { 
              stroke: '#14b8a6', // Teal color for data stream
              strokeWidth: 4, 
              filter: 'drop-shadow(0 0 4px rgba(20, 184, 166, 0.8))' // Glowing effect
            }
          };
        }
        return e;
      }));

      addLog(message);
      
      setPopover({
        title: "pipe() Executed (IPC Established)",
        explanation: "pipe() creates a unidirectional memory buffer for Inter-Process Communication (IPC). By default, children inherit file descriptors from their parent. We have visualized this by opening a data stream between the selected process and its parent."
      });
    } catch (err) { 
        addLog(err.response?.data?.error || "pipe() failed"); 
    }
  };

  const triggerIOEdge = (sourceId, targetId, fd, isWrite) => {
    const ioEdgeId = `io-${Date.now()}`;
    const newEdge = {
      id: ioEdgeId,
      source: sourceId,
      target: targetId,
      animated: true,
      label: `FD: ${fd} (${isWrite ? 'write' : 'read'})`,
      labelStyle: { fill: isWrite ? '#0ea5e9' : '#0284c7', fontWeight: 'bold' },
      labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 },
      style: { stroke: isWrite ? '#0ea5e9' : '#0284c7', strokeWidth: 3, strokeDasharray: '5,5' }
    };

    setEdges((eds) => [...eds, newEdge]);

    // Simulate close() by removing the edge after 4 seconds
    setTimeout(() => {
      setEdges((eds) => eds.filter(e => e.id !== ioEdgeId));
      addLog(`close(${fd}) executed automatically.`);
    }, 4000);
  };

  const handleWriteSubmit = async (filename, content) => {
    try {
      const res = await api.writeFile(parseInt(selectedNodeId), filename, content);
      setWriteModalOpen(false);
      addLog(res.data.message);
      
      // Data flows from Process TO File System
      triggerIOEdge(selectedNodeId, 'FS', res.data.fd, true);

      setPopover({
        title: "File I/O (open & write)",
        explanation: `The process requested the OS to open '${filename}'. The OS allocated File Descriptor (FD) ${res.data.fd} to this process. The process then pushed data through this FD to the File System.`
      });
    } catch (err) { addLog(err.response?.data?.error || "write() failed"); }
  };

  const handleReadSubmit = async (filename) => {
    try {
      const res = await api.readFile(parseInt(selectedNodeId), filename);
      addLog(res.data.message);
      
      // Data flows from File System TO Process
      triggerIOEdge('FS', selectedNodeId, res.data.fd, false);

      setPopover({
        title: "File I/O (open & read)",
        explanation: `The process called open() for reading. The OS gave it FD ${res.data.fd}. When read() is called, the OS streams data from the File System back into the process's memory.`
      });
      return res.data.content;
    } catch (err) { addLog(err.response?.data?.error || "read() failed"); return null; }
  };

  const requireSelection = (setter) => {
      if (selectedNodeId && selectedNodeId !== 'FS') setter(true);
      else addLog("Error: Select a specific process to perform File I/O!");
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui', backgroundColor: '#f1f5f9' }}>
      <Sidebar 
        onFork={handleFork} 
        onExec={handleExec} 
        onKill={handleKill} 
        onWait={handleWait} 
        onPipe={handlePipe}
        onWriteClick={() => requireSelection(setWriteModalOpen)}
        onReadClick={() => requireSelection(setReadModalOpen)}
      />

      <WriteModal isOpen={isWriteModalOpen} onClose={() => setWriteModalOpen(false)} onSubmit={handleWriteSubmit} />
      <ReadModal isOpen={isReadModalOpen} onClose={() => setReadModalOpen(false)} onRead={handleReadSubmit} />
      
      <div style={{ flex: 1, position: 'relative' }}>
        <Popover title={popover.title} explanation={popover.explanation} onClose={() => setPopover({title:'', explanation:''})} />
        
        <ReactFlow 
          nodes={nodes} edges={edges} 
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onNodeClick={onNodeClick}
          fitView
        >
          <Background color="#cbd5e1" gap={16} />
          <Controls />
        </ReactFlow>
        <TerminalLogger logs={logs} />
      </div>
    </div>
  );
}