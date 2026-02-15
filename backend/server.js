const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const uploadRoutes = require('./routes/uploadRoutes');
const { startCleanupJob } = require('./utils/cleanup');

const app = express();

// Connect to MongoDB
connectDB();

// --- CORS CONFIGURATION ---
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-password']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// START BACKGROUND JOB FOR CLEANUP (Does not block user requests)
startCleanupJob();

// --- ROUTES ---
app.use('/api', uploadRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 403 for any unmatched API routes (Security feature)
app.use('/api/*', (req, res) => {
  res.status(403).json({ error: 'Forbidden: Invalid endpoint' });
});

// --- GLOBAL ERROR HANDLER ---
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File size too large. Limit is 10MB.' });
  }
  
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));