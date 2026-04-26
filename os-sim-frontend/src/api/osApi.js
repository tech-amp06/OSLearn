import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

export const getRootPid = () => axios.get(`${API_BASE}/getpid`);
export const forkProcess = (parentPid) => axios.post(`${API_BASE}/fork`, { parentPid });
export const execProcess = (pid, newCommand) => axios.post(`${API_BASE}/exec`, { pid, newCommand });
export const killProcess = (pid) => axios.post(`${API_BASE}/kill`, { pid });
export const waitProcess = (pid) => axios.post(`${API_BASE}/wait`, { pid });
export const pipeProcess = (sourcePid, targetPid) => axios.post(`${API_BASE}/pipe`, { sourcePid, targetPid });
export const writeFile = (pid, filename, content) => axios.post(`${API_BASE}/write`, { pid, filename, content });
export const listFiles = () => axios.get(`${API_BASE}/files`);
export const readFile = (pid, filename) => axios.post(`${API_BASE}/read`, { pid, filename });

export const sendSignal = (pid, signal) => axios.post(`${API_BASE}/signal`, { pid, signal });
export const syncSystem = () => axios.get(`${API_BASE}/sync`);