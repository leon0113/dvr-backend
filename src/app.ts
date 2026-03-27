import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import router from './route';
import config from './config';
import { UserModel } from './app/modules/authentication/user/user.model';

const app: Application = express();

const corsOptions = {
  origin: [
    'https://dvr-sample.netlify.app',
    'https://youngcast.classicecommerce.com',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3001',
  ],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── DB connection (runs once per cold start, cached after that) ────────────────
let dbConnected = false;

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  if (!dbConnected) {
    try {
      await mongoose.connect(config.database_url);
      dbConnected = true;
      // Seed default admin if none exists
      const exists = await UserModel.findOne({ role: 'admin' });
      if (!exists) {
        await UserModel.create({
          name: 'Admin',
          email: 'admin@nomail.com',
          password: '1234567',
          role: 'admin',
        });
      }
    } catch (err) {
      return next(err);
    }
  }
  next();
});

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/v1/', router);

app.get('/', (_req: Request, res: Response) => {
  res.send('Dream Valley Realty API — working successfully');
});

// ── Global error handler ───────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.status_code || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({
    success: false,
    message,
    ...(config.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

export default app;
