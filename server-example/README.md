# Optional WebSocket Server

This is an optional Node.js server for enabling real-time multi-user key exchange demonstrations.

## Features

- Real-time key exchange between multiple clients
- Broadcasting of public keys
- Session management
- CORS enabled

## Setup

```bash
cd server-example
npm install
node server.js
```

Server will start on `http://localhost:3001`

## Integration

To enable WebSocket in the frontend:

1. Install Socket.IO client:
```bash
npm install socket.io-client
```

2. Uncomment WebSocket code in `src/utils/socketClient.js`

3. Update the Lab component to use socket events

## Use Cases

- Classroom demonstrations with multiple students
- Remote collaborative learning
- Live demonstrations during presentations
- Multi-party key exchange experiments

## Security Note

This example server is for educational use only. Do not use in production without proper authentication and security measures.
