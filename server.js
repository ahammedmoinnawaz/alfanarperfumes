import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import createOrderHandler from './api/create-order.js';
import verifyPaymentHandler from './api/verify-payment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PUBLIC_FILES = new Set([
  '/index.html',
  '/collection.html',
  '/product.html',
  '/checkout.html',
  '/products.json',
  '/script.js',
  '/style.css',
]);

const ASSETS_DIR = path.resolve(__dirname, 'public', 'assets');
const ALLOWED_ASSET_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);

app.use(express.json({ limit: '64kb' }));

app.post('/api/create-order', createOrderHandler);
app.post('/api/verify-payment', verifyPaymentHandler);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/favicon.ico', (_req, res) => {
  res.sendFile(
    path.join(__dirname, 'public', 'assets', 'aistudio', 'logo_header_for_dark_background_33a9dc4d.png')
  );
});

app.get(/^\/assets\/(.+)$/, (req, res) => {
  const relPath = req.params[0];
  let decoded;
  try {
    decoded = decodeURIComponent(relPath);
  } catch {
    return res.status(400).end();
  }
  const resolvedPath = path.resolve(ASSETS_DIR, decoded);
  if (!resolvedPath.startsWith(ASSETS_DIR + path.sep)) {
    return res.status(403).end();
  }
  const ext = path.extname(resolvedPath).toLowerCase();
  if (!ALLOWED_ASSET_EXTS.has(ext)) {
    return res.status(404).end();
  }
  return res.sendFile(resolvedPath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).end();
    }
  });
});

app.use((req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && PUBLIC_FILES.has(req.path)) {
    return res.sendFile(path.join(__dirname, req.path.slice(1)));
  }
  next();
});

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Al-Fanar Perfumes server listening on http://${HOST}:${PORT}`);
});
