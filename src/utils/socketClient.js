let socket = null;

export function initSocket(url = 'ws://localhost:3001') {
  if (typeof io !== 'undefined') {
    socket = io(url);

    socket.on('connect', () => {
      console.log('Connected to DH server');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from DH server');
    });

    return socket;
  }

  return null;
}

export function emitKeyExchange(data) {
  if (socket) {
    socket.emit('keyExchange', data);
  }
}

export function onKeyExchange(callback) {
  if (socket) {
    socket.on('keyExchange', callback);
  }
}

export function disconnect() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
