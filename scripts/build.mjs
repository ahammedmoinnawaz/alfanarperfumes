import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const JS_FILES = [
  'server.js',
  'api/create-order.js',
  'api/verify-payment.js',
  'script.js',
];

const PUBLIC_FILES = [
  'index.html',
  'collection.html',
  'product.html',
  'checkout.html',
  'products.json',
  'script.js',
  'style.css',
];

for (const file of JS_FILES) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, file)], {
    stdio: 'inherit',
  });
}

JSON.parse(readFileSync(path.join(ROOT, 'products.json'), 'utf8'));

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const file of PUBLIC_FILES) {
  cpSync(path.join(ROOT, file), path.join(DIST, file));
}

const assetsSrc = path.join(ROOT, 'public', 'assets');
if (existsSync(assetsSrc)) {
  cpSync(assetsSrc, path.join(DIST, 'assets'), { recursive: true });
}

const faviconSrc = path.join(
  ROOT,
  'public',
  'assets',
  'aistudio',
  'logo_header_for_dark_background_33a9dc4d.png'
);
if (existsSync(faviconSrc)) {
  cpSync(faviconSrc, path.join(DIST, 'favicon.ico'));
}

console.log('Build complete: dist/ generated with public storefront files and assets.');
