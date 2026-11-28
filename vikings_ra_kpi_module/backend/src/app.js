import express from 'express';
import cors from 'cors';
import env from './config/env.js';
import { authenticate } from './middleware/authMiddleware.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import reportingRoutes from './routes/reportingRoutes.js';
import kpiRoutes from './routes/kpiRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

const app = express();

const allowedOrigins = [
  env.FRONTEND_ORIGIN,
  'http://localhost:5175',
  'http://localhost:5173',
  'http://127.0.0.1:5175',
  'http://127.0.0.1:5173'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '100kb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: env.DEMO_MODE ? 'demo' : 'production',
    uptime: process.uptime()
  });
});

// Protected API Routes
app.use('/api/dashboard', authenticate, dashboardRoutes);
app.use('/api/reports', authenticate, reportingRoutes);
app.use('/api/kpis', authenticate, kpiRoutes);

// Centralized Error Handling
app.use(errorMiddleware);

export default app;
