import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';

import { fileURLToPath } from 'node:url';
import { validateEnv, env } from './config/env.js';
import { makeLimiter } from './middleware/rateLimit.js';
import originCheck from './middleware/originCheck.js';
import jsonOnly from './middleware/jsonOnly.js';
import { errorHandler, notFound } from './middleware/error.js';
import apiRoutes from './routes/api.routes.js';

validateEnv();
const app = express();
app.disable('x-powered-by');
if (env.nodeEnv === 'production') app.set('trust proxy', 1);

app.use(helmet());
if (env.allowedOrigin) app.use(cors({ origin: env.allowedOrigin.split(',').map((origin) => origin.trim()), credentials: true }));
app.use(originCheck);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', makeLimiter({ windowMs: 60_000, max: 120 }));
app.use('/api', jsonOnly);
app.use('/api', apiRoutes);

const clientDistDir = path.resolve(import.meta.dirname, '../../client/dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir, { index: false }));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(clientDistDir, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);
export default app;
