import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import paymentRoutes from './routes/payment';
import productRoutes from './routes/products';
import cartRoutes from './routes/cart';
import waitingListRoutes from './routes/waitingList';
import orderRoutes from './routes/orders';
import contactRoutes from './routes/contact';

const app = express();

// Trust Vercel / reverse-proxy headers so express-rate-limit reads client IP cleanly
app.set('trust proxy', 1);

// Cached MongoDB connection helper for serverless runtimes (Vercel Functions)
let dbConnectionPromise: Promise<typeof mongoose> | null = null;

async function ensureDatabaseConnection(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose.connect(uri).catch((err) => {
      dbConnectionPromise = null;
      throw err;
    });
  }

  await dbConnectionPromise;
}

const allowedOrigins = new Set<string>(
  [
    process.env.FRONTEND_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    'http://localhost:5173',
  ].filter((origin): origin is string => Boolean(origin))
);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow same-origin / server-to-server requests with no Origin header
    if (!origin || allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  max:
    process.env.NODE_ENV === 'development'
      ? 1000
      : parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    process.env.NODE_ENV === 'development' &&
    (req.ip === '127.0.0.1' ||
      req.ip === '::1' ||
      !!req.ip?.startsWith('192.168.')),
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  })
);

app.use(cors(corsOptions));
app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health checks (do not require DB connection)
const healthHandler = (_req: express.Request, res: express.Response) => {
  res.json({
    status: 'healthy',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Ensure MongoDB is connected before handling API routes (needed in serverless mode)
app.use('/api', async (_req, res, next) => {
  try {
    await ensureDatabaseConnection();
    next();
  } catch (error) {
    res.status(503).json({
      error: 'Database unavailable',
      message: error instanceof Error ? error.message : 'Unable to connect to database',
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/waiting-list', waitingListRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);

// Root
app.get('/', (_req, res) => {
  res.json({
    message: 'VALMORÉ API Server',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: 'The requested endpoint does not exist.',
    path: req.path,
  });
});

export default app;
