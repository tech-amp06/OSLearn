const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// sandboxed "Hard Drive"
const storageDir = path.join(__dirname, '../fs-storage');
if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir);

// activeProcesses tracks state, parentPid, and diagnostic metadata
const activeProcesses = {};
const rootPid = process.pid;
let nextFd = 3;

// Helper: Simulate virtual memory addressing
const generateMemoryOffset = () => `0x${Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase()}`;

// Initialize Root
activeProcesses[rootPid] = {
    process: process,
    command: 'init (root)',
    parentPid: null,
    state: 'RUNNING',
    memoryBase: generateMemoryOffset(),
    startTime: new Date().toISOString()
};

exports.getRoots = (req, res) => {
    res.json({ pid: rootPid, message: `System fetched Root PID: ${rootPid}` });
};

// 1. Updated fork() with automatic Zombie transition
exports.forkProcess = (req, res) => {
    const parentPid = req.body.parentPid || rootPid;
    const child = spawn('node', ['-e', 'setInterval(() => {}, 1000)']);

    activeProcesses[child.pid] = {
        process: child,
        command: 'default_proc',
        parentPid,
        state: 'RUNNING',
        memoryBase: generateMemoryOffset(),
        startTime: new Date().toISOString()
    };

    child.on('exit', () => {
        if (activeProcesses[child.pid]) {
            activeProcesses[child.pid].state = 'ZOMBIE';
        }
    });

    res.json({ parentPid, childPid: child.pid });
};

// 2. Functional exec() with image replacement logic
exports.execProcess = (req, res) => {
    const { pid, newCommand } = req.body;
    const oldPid = parseInt(pid);

    if (oldPid === rootPid) return res.status(400).json({ error: 'Cannot exec() root!' });
    if (!activeProcesses[oldPid]) return res.status(404).json({ error: 'Process not found.' });

    // Kill old image
    activeProcesses[oldPid].process.kill('SIGTERM');

    // Spawn replacement
    const newChild = spawn(newCommand, { shell: true, stdio: 'pipe' });
    const parentPid = activeProcesses[oldPid].parentPid;

    delete activeProcesses[oldPid];
    activeProcesses[newChild.pid] = {
        process: newChild,
        command: newCommand,
        parentPid: parentPid,
        state: 'RUNNING',
        memoryBase: generateMemoryOffset(),
        startTime: new Date().toISOString()
    };

    newChild.on('exit', () => {
        if (activeProcesses[newChild.pid]) {
            activeProcesses[newChild.pid].state = 'ZOMBIE';
        }
    });

    res.json({
        oldPid,
        newPid: newChild.pid,
        newCommand,
        message: `exec(): Image replaced. PID changed from ${oldPid} -> ${newChild.pid}`
    });
};

// 3. Recursive wait() for grandchild zombie cleanup
exports.waitProcess = (req, res) => {
    const parentPid = parseInt(req.body.pid);
    const reapedZombies = [];

    const reapRecursive = (ppid) => {
        Object.keys(activeProcesses).forEach(id => {
            const proc = activeProcesses[id];
            if (proc.parentPid == ppid && proc.state === 'ZOMBIE') {
                reapedZombies.push(parseInt(id));
                delete activeProcesses[id];
                reapRecursive(id); // Recurse to clean up descendants
            }
        });
    };

    reapRecursive(parentPid);
    res.json({ parentPid, reapedZombies });
};

// 4. Functional IPC (Real piping between processes)
exports.pipeProcess = (req, res) => {
    const { sourcePid, targetPid } = req.body;
    const source = activeProcesses[sourcePid];
    const target = activeProcesses[targetPid];

    if (!source || !target) return res.status(404).json({ error: 'Process(es) not found' });

    // Connect system streams
    source.process.stdout.pipe(target.process.stdin);

    res.json({
        sourcePid,
        targetPid,
        message: `IPC Pipe: [${sourcePid}] STDOUT -> [${targetPid}] STDIN`
    });
};

exports.killProcess = (req, res) => {
    const targetPid = parseInt(req.body.pid);
    if (!activeProcesses[targetPid]) return res.status(404).send();

    activeProcesses[targetPid].process.kill();
    activeProcesses[targetPid].state = 'ZOMBIE';
    activeProcesses[targetPid].exitTime = new Date().toISOString(); // Precision Metadata

    res.json({
        success: true,
        terminatedPid: targetPid,
        newState: 'ZOMBIE'
    });
};

exports.sendSignal = (req, res) => {
    const { pid, signal } = req.body;
    const target = activeProcesses[parseInt(pid)];

    if (!target) return res.status(404).json({ error: 'Process not found' });

    target.process.kill(signal);
    if (signal === 'SIGSTOP') target.state = 'STOPPED';
    if (signal === 'SIGCONT') target.state = 'RUNNING';

    res.json({ pid, signal, newState: target.state });
};

exports.syncSystem = (req, res) => {
    const tableSnapshot = Object.keys(activeProcesses).map(pid => ({
        pid: parseInt(pid),
        parentPid: activeProcesses[pid].parentPid,
        command: activeProcesses[pid].command,
        state: activeProcesses[pid].state,
        memoryBase: activeProcesses[pid].memoryBase
    }));
    res.json({ processes: tableSnapshot, rootPid });
};

// --- File I/O remains consistent with your storage logic ---
exports.writeFile = (req, res) => {
    const { pid, filename, content } = req.body;
    if (!activeProcesses[pid]) return res.status(404).json({ error: 'Process not found.' });
    const safePath = path.join(storageDir, path.basename(filename));
    fs.writeFileSync(safePath, content, 'utf-8');
    res.json({ fd: nextFd++, message: `write() successful to ${filename}` });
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
    if (!fs.existsSync(safePath)) return res.status(404).json({ error: 'File not found.' });
    const content = fs.readFileSync(safePath, 'utf-8');
    res.json({ fd: nextFd++, content, message: `read() successful from ${filename}` });
};