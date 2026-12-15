import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getDb } from './server/db.ts';
import { seedDatabase } from './server/seed.ts';
import { publicRoutes } from './server/routes/publicRoutes.ts';
import { adminRoutes } from './server/routes/adminRoutes.ts';
import { backofficeRoutes } from './server/routes/backofficeRoutes.ts';
import { registerSseClient } from './server/realtime.ts';

export function createApp() {
  const db = getDb();
  seedDatabase(db);

  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // SSE Real-time Stream
  app.get('/api/events', (req, res) => {
    const channel = String(req.query.channel || 'all');
    const cleanup = registerSseClient(res, channel);
    req.on('close', cleanup);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'MOW OS', business: 'MEALS ON WHEELS' });
  });

  app.use('/api/public', publicRoutes);
  app.use('/api', adminRoutes);
  app.use('/api', backofficeRoutes);

  return app;
}

async function startServer() {
  const app = createApp();
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MOW OS server listening on http://localhost:${PORT}`);
  });
}

// Only start HTTP listener when executed directly (allows Vitest to import createApp)
if (process.env.VITEST !== 'true') {
  startServer().catch((err) => {
    console.error('Failed to start MOW OS server:', err);
    process.exit(1);
  });
}
