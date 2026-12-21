import { io } from 'socket.io-client';

export const socket = io('/', {
  transports: ['websocket', 'polling'],
  reconnection: true
});

socket.on('connect', () => {
  console.log('⚡ Connected to KrishiConnect Real-Time updates (Socket.IO)');
});

// Broadcast to local listeners
socket.on('data:changed', data => {
  window.dispatchEvent(new CustomEvent('agri:data:changed', { detail: data }));
});

// SSE backup stream
try {
  const evtSource = new EventSource('/api/events');
  evtSource.addEventListener('data:changed', e => {
    try {
      window.dispatchEvent(new CustomEvent('agri:data:changed', { detail: JSON.parse(e.data || '{}') }));
    } catch {}
  });
} catch {}
