const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// sandboxed "Hard Drive"
const storageDir = path.join(__dirname, '../fs-storage');
if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir);

// activeProcesses now tracks state and parentPid
// format: { [pid]: { process, command, parentPid, state } }
const activeProcesses = {}; 
const rootPid = process.pid;
let nextFd = 3;

activeProcesses[rootPid] = {
    process: process, // The main Node server process
    command: 'init (root)', 
    parentPid: null, 
    state: 'RUNNING'
};

exports.getRoots = (req, res) => {
    res.json({ pid: rootPid, message: `System fetched Root PID: ${rootPid}` });
};

exports.forkProcess = (req, res) => {
    const parentPid = req.body.parentPid || rootPid;
    const child = spawn('node', ['-e', 'setInterval(() => {}, 1000)']);
    
    activeProcesses[child.pid] = { 
        process: child, 
        command: 'default', 
        parentPid, 
        state: 'RUNNING' 
    };

    console.log(`[OS-SIM] fork() -> Parent ${parentPid} spawned Child ${child.pid}`);
    res.json({ parentPid, childPid: child.pid });
};

exports.execProcess = (req, res) => {
    const { pid, newCommand } = req.body;
    if (pid === rootPid) return res.status(400).json({ error: 'Cannot exec() root!' });
    if (!activeProcesses[pid]) return res.status(404).json({ error: `Process not found.` });

    activeProcesses[pid].command = newCommand;
    res.json({ pid, newCommand });
};

exports.killProcess = (req, res) => {
    const targetPid = req.body.pid;
    if (targetPid === rootPid) return res.status(400).json({ error: 'Cannot kill root!' });
    if (!activeProcesses[targetPid]) return res.status(404).json({ error: `Process not found.` });

    // 1. Kill the actual dummy process
    activeProcesses[targetPid].process.kill(); 
    
    // 2. Mark as Zombie (Do not delete from process table yet!)
    activeProcesses[targetPid].state = 'ZOMBIE';
    
    // 3. Orphan adoption: Find all children of this process and reparent them to root
    const orphans = [];
    Object.keys(activeProcesses).forEach(id => {
        if (activeProcesses[id].parentPid === targetPid) {
            activeProcesses[id].parentPid = rootPid;
            orphans.push(id);
        }
    });

    res.json({ 
        pid: targetPid, 
        orphans, // Send orphan list to frontend to visually update edges
        newParent: rootPid 
    });
};

exports.waitProcess = (req, res) => {
    const parentPid = req.body.pid;
    const reapedZombies = [];

    // Find all zombie children of this parent and completely remove them (reap them)
    Object.keys(activeProcesses).forEach(id => {
        if (activeProcesses[id].parentPid === parentPid && activeProcesses[id].state === 'ZOMBIE') {
            delete activeProcesses[id];
            reapedZombies.push(parseInt(id));
        }
    });

    res.json({ parentPid, reapedZombies });
};

exports.pipeProcess = (req, res) => {
    const { pid } = req.body;
    
    if (pid === rootPid) {
        return res.status(400).json({ error: 'Select a child process to establish a pipe with its parent.' });
    }
    
    if (!activeProcesses[pid]) {
        return res.status(404).json({ error: `Process not found.` });
    }

    const parentPid = activeProcesses[pid].parentPid;
    
    if (!activeProcesses[parentPid]) {
        return res.status(400).json({ error: 'Cannot pipe: Parent process is dead or missing.' });
    }

    console.log(`[OS-SIM] pipe() -> Data stream opened between Child ${pid} and Parent ${parentPid}`);
    
    // Simulate data transfer
    const mockDataPacket = `0x${Math.floor(Math.random() * 16777215).toString(16).toUpperCase()}`;

    res.json({ 
        sourcePid: pid, 
        targetPid: parentPid, 
        message: `pipe() active: Process ${pid} sent payload [${mockDataPacket}] to Parent ${parentPid}` 
    });
};

exports.writeFile = (req, res) => {
    const { pid, filename, content } = req.body;
    
    if (!activeProcesses[pid]) return res.status(404).json({ error: 'Process not found.' });

    // Simulate open() returning a file descriptor
    const fd = nextFd++; 
    const safePath = path.join(storageDir, path.basename(filename)); // Prevent directory traversal

    // Actually write the file to the OS
    fs.writeFileSync(safePath, content, 'utf-8');

    console.log(`[OS-SIM] open() & write() -> Process ${pid} wrote to ${filename} via FD: ${fd}`);
    res.json({ fd, message: `open('${filename}') -> FD ${fd}. write(${fd}, data) executed.` });
};

exports.listFiles = (req, res) => {
    try {
        const files = fs.readdirSync(storageDir);
        res.json({ files });
    } catch (err) {
        res.status(500).json({ error: 'Failed to read file system' });
    }
};

exports.readFile = (req, res) => {
    const { pid, filename } = req.body;
    
    if (!activeProcesses[pid]) return res.status(404).json({ error: 'Process not found.' });

    const safePath = path.join(storageDir, path.basename(filename));
    if (!fs.existsSync(safePath)) return res.status(404).json({ error: 'File not found on disk.' });

    const fd = nextFd++;
    const content = fs.readFileSync(safePath, 'utf-8');

    console.log(`[OS-SIM] open() & read() -> Process ${pid} read ${filename} via FD: ${fd}`);
    res.json({ fd, content, message: `open('${filename}') -> FD ${fd}. read(${fd}) executed.` });
};