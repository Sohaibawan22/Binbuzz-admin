// Central configuration for the BinBuzz frontend
const HOST = window.location.hostname || 'localhost';
const PORT = '5000';

export const API_BASE = `http://${HOST}:${PORT}/api`;
export const SOCKET_URL = `http://${HOST}:${PORT}`;

console.log('📡 [Config] API Base:', API_BASE);
console.log('🔌 [Config] Socket URL:', SOCKET_URL);
