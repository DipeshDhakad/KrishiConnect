let ioInstance = null;
const sseClients = new Set();

exports.init = (io) => {
  ioInstance = io;
  io.on('connection', socket => {
    console.log('⚡ Real-time socket connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('⚡ Real-time socket disconnected:', socket.id);
    });
  });
};

exports.addSseClient = (res) => {
  sseClients.add(res);
  res.on('close', () => sseClients.delete(res));
};

exports.emit = (event, data = {}) => {
  console.log(`[RealTime] Broadcast event: ${event}`);
  // 1. Socket.IO broadcast
  if (ioInstance) {
    ioInstance.emit(event, data);
    ioInstance.emit('data:changed', { event, data });
  }

  // 2. Server-Sent Events broadcast
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  const changedPayload = `event: data:changed\ndata: ${JSON.stringify({ event, data })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
      client.write(changedPayload);
    } catch {
      sseClients.delete(client);
    }
  }
};
