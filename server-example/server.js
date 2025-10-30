const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const sessions = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('joinSession', (sessionId) => {
    socket.join(sessionId);
    console.log(`Client ${socket.id} joined session ${sessionId}`);

    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, {
        participants: [],
        parameters: null,
      });
    }

    const session = sessions.get(sessionId);
    session.participants.push(socket.id);

    socket.emit('sessionJoined', {
      sessionId,
      participantCount: session.participants.length,
    });
  });

  socket.on('setParameters', (data) => {
    const { sessionId, p, g } = data;
    if (sessions.has(sessionId)) {
      sessions.get(sessionId).parameters = { p, g };
      io.to(sessionId).emit('parametersSet', { p, g });
      console.log(`Parameters set for session ${sessionId}: p=${p}, g=${g}`);
    }
  });

  socket.on('sendPublicKey', (data) => {
    const { sessionId, publicKey, from } = data;
    console.log(`Public key from ${from} in session ${sessionId}`);

    socket.to(sessionId).emit('publicKeyReceived', {
      publicKey,
      from,
      timestamp: Date.now(),
    });
  });

  socket.on('computeSecret', (data) => {
    const { sessionId, success } = data;
    socket.to(sessionId).emit('secretComputed', {
      from: socket.id,
      success,
      timestamp: Date.now(),
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);

    sessions.forEach((session, sessionId) => {
      const index = session.participants.indexOf(socket.id);
      if (index > -1) {
        session.participants.splice(index, 1);
        if (session.participants.length === 0) {
          sessions.delete(sessionId);
        }
      }
    });
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Diffie-Hellman WebSocket server running on port ${PORT}`);
  console.log(`Connect clients to: http://localhost:${PORT}`);
});
