require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose'), http = require('http');
const { Server } = require('socket.io');
const realTime = require('./realTime');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

realTime.init(io);

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use('/api', require('./routes'));
app.use((e, req, res, next) => {
  console.error(e);
  res.status(e.status || 500).json({ message: e.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agridirect';

mongoose.connect(MONGO_URI)
  .then(() => {
    server.listen(PORT, () => {
      console.log(`✅ KrishiConnect API running on port ${PORT} with MongoDB & Real-Time Socket.IO`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
