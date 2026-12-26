import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Build CORS options allowing localhost development and configured Vercel URLs.
 */
function createCorsOptions() {
  const rawOrigins = process.env.FRONTEND_URL || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (allowedOrigins.length === 0) {
    return { origin: true };
  }

  return {
    origin(origin, callback) {
      // Allow requests with no Origin header (health checks, curl, mobile clients)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (
        allowedOrigins.includes(normalized) ||
        normalized.startsWith('http://localhost:') ||
        normalized.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} không được phép bởi CORS.`));
    },
  };
}

app.use(cors(createCorsOptions()));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    name: 'Todo App API',
    status: 'running',
    endpoints: ['/api/health', '/api/tasks'],
  });
});

app.get('/api/health', (_req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/tasks', taskRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: 'Đường dẫn API không tồn tại.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('API Error:', err);
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || 'Dữ liệu không hợp lệ.', errors: messages });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Lỗi máy chủ nội bộ.',
  });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Không thể khởi động server:', error.message);
    process.exit(1);
  }
}

startServer();
