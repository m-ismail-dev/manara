import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { validateEnv, env } from './config/env.js';
import { apiLimiter, originCheck, jsonOnly, auth } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import apiRoutes from './routes/api.routes.js';
import { ApiError } from './errors/apiError.js';

validateEnv();

const app = express();
app.disable('x-powered-by');
if (env.nodeEnv === 'production') app.set('trust proxy', 1);

app.use(helmet());
env.allowedOrigin && app.use(cors({ origin: env.allowedOrigin, credentials: true }))
app.use('/api', apiLimiter, originCheck, jsonOnly, express.json({ limit: '100kb' }), cookieParser());
app.use('/api', apiRoutes);
app.use('/api', (req, res, next) => next(new ApiError('NOT_FOUND')));

const clientDistDir = path.join(import.meta.dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(clientDistDir, 'index.html'), (error) => error && next(error));
  });
}

app.use(errorHandler);

app.listen(env.port, () => console.log(`Manara server running on \x1b[32;1mhttp://localhost:${env.port}\x1b[0m`));
