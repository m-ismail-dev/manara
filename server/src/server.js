import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import { validateEnv, env } from './config/env.js';
import { apiLimiter, originCheck, jsonOnly, auth } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import apiRoutes from './routes/api.routes.js';
import { ApiError } from './errors/apiError.js';

validateEnv();

const app = express();
app.disable('x-powered-by');
if (env.nodeEnv === 'production') app.set('trust proxy', 1);

app.use('/api', apiLimiter, originCheck, jsonOnly, express.json({ limit: '100kb' }), cookieParser());
app.use('/api', apiRoutes);
app.use('/api', (req, res, next) => next(new ApiError('NOT_FOUND')));

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(publicDir, 'index.html'), (error) => error && next(error));
  });
}

app.use(errorHandler);

app.listen(env.port, () => console.log(`Manara server listening on http://localhost:${env.port}`));
