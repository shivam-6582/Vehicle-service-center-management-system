import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { connectDB } from './backend/config/db.js';
import { seedInitialDatabase } from './backend/config/seed.js';
import authRoutes from './backend/routes/authRoutes.js';
import dashboardRoutes from './backend/routes/dashboardRoutes.js';
import customerRoutes from './backend/routes/customerRoutes.js';
import vehicleRoutes from './backend/routes/vehicleRoutes.js';
import bookingRoutes from './backend/routes/bookingRoutes.js';
import inventoryRoutes from './backend/routes/inventoryRoutes.js';
import invoiceRoutes from './backend/routes/invoiceRoutes.js';
import paymentRoutes from './backend/routes/paymentRoutes.js';
import settingsRoutes from './backend/routes/settingsRoutes.js';
import activityLogRoutes from './backend/routes/activityLogRoutes.js';
import notificationRoutes from './backend/routes/notificationRoutes.js';
import backupRoutes from './backend/routes/backupRoutes.js';
import { errorHandler } from './backend/middleware/errorHandler.js';
import { requestSanitizer } from './backend/middleware/security.js';
import { rateLimiter } from './backend/middleware/rateLimiter.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB Connection and seed initial data
  await connectDB();
  await seedInitialDatabase();

  // Middlewares
  app.use(cors());
  app.use(
    helmet({
      contentSecurityPolicy: false, // Allowed for embedded Vite dev server
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(morgan('dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(requestSanitizer);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      system: 'Vehicle Service Center Management System Backend',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // Backend API Routes
  app.use('/api/v1/auth', rateLimiter({ max: 50 }), authRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/customers', customerRoutes);
  app.use('/api/v1/vehicles', vehicleRoutes);
  app.use('/api/v1/bookings', bookingRoutes);
  app.use('/api/v1/inventory', inventoryRoutes);
  app.use('/api/v1/invoices', invoiceRoutes);
  app.use('/api/v1/payments', paymentRoutes);
  app.use('/api/v1/settings', settingsRoutes);
  app.use('/api/v1/activity-logs', activityLogRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/backup', backupRoutes);

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler
  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', async () => {
    console.log(`[Server] Enterprise Service Center API & App running on http://0.0.0.0:${PORT}`);
    if (process.env.NODE_ENV !== 'production') {
      try {
        const open = (await import('open')).default;
        await open(`http://localhost:${PORT}`);
      } catch (err) {
        console.error('[Open Browser Error]', err);
      }
    }
  });
}

startServer().catch((err) => {
  console.error('[Server Crash]', err);
});
