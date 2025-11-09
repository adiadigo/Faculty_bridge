const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const facultyRoutes = require('./routes/faculty');
const adminRoutes = require('./routes/admin');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Socket.IO authentication and room management
io.use(authenticateSocket);

io.on('connection', (socket) => {
  const { userId, role } = socket.user;
  
  // Join user-specific room
  socket.join(`${role}_${userId}`);
  
  console.log(`${role} ${userId} connected`);
  
  socket.on('disconnect', () => {
    console.log(`${role} ${userId} disconnected`);
  });
});

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', studentRoutes);
app.use('/api', facultyRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 4000;

// Database connection and server start
async function startServer() {
  try {
    // Wait for database to be ready
    const waitForDatabase = require('./wait-for-db');
    await waitForDatabase();
    
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Run migrations and seeds in development
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ force: false });
      console.log('Database synchronized');
      
      // Run seeds if tables are empty
      const { Student } = require('./models');
      const studentCount = await Student.count();
      if (studentCount === 0) {
        console.log('Running database seeds...');
        const { execSync } = require('child_process');
        try {
          execSync('npx sequelize-cli db:seed:all', { stdio: 'inherit' });
        } catch (error) {
          console.log('Seed script not available, continuing...');
        }
      }
    }
    
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = { app, server, io };