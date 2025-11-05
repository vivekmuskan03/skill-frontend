import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// --- Import your route files here ---
// Example: import authRoutes from './routes/authRoutes.js';

const app = express();

// --- CORS Configuration (The Important Part) ---
// The browser's Origin header does NOT include a trailing slash.
// Your configuration must match it exactly.
const corsOptions = {
  // Use the environment variable directly. Do NOT add a slash.
  origin: process.env.FRONTEND_ORIGIN,
  // This is crucial for allowing the browser to send cookies (like your JWT token)
  credentials: true,
};
app.use(cors(corsOptions));

// --- Other Standard Middleware ---

// For logging requests
app.use(morgan('dev'));

// For parsing JSON request bodies
app.use(express.json());

// For parsing cookies, which you use for JWT
app.use(cookieParser());

// --- API Routes ---
// app.use('/api/auth', authRoutes);
// ... add your other routes here

// --- Error Handling Middleware (should be last) ---
app.use(notFound);
app.use(errorHandler);

export default app;