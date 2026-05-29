export const API_BASE = import.meta.env.VITE_API_URL || 'https://finalbinbuzzserver-production.up.railway.app/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://finalbinbuzzserver-production.up.railway.app';

console.log('📡 [Config] API Base:', API_BASE);
console.log('🔌 [Config] Socket URL:', SOCKET_URL);
