import { createServer as httpServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { ShopError } from './shop.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']],
]);

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function body(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new ShopError(415, 'Content-Type must be application/json');
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes <= 16384) chunks.push(chunk);
  }
  if (bytes > 16384) throw new ShopError(413, 'Request body exceeds 16 KiB');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    if (error instanceof SyntaxError) throw new ShopError(400, 'Invalid JSON');
    throw error;
  }
}

export function createServer(shop, { logError = console.error } = {}) {
  return httpServer(async (request, response) => {
    try {
      const path = new URL(request.url, 'http://localhost').pathname;
      if (request.method === 'GET' && path === '/api/products') {
        return json(response, 200, shop.products());
      }
      if (request.method === 'GET' && assets.has(path)) {
        const [file, type] = assets.get(path);
        const content = readFileSync(new URL(`../public/${file}`, import.meta.url));
        response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
        return response.end(content);
      }
      if (request.method === 'POST' && path === '/api/quote') {
        return json(response, 200, shop.quote(await body(request)));
      }
      if (request.method === 'POST' && path === '/api/orders') {
        const result = shop.checkout(await body(request), request.headers['idempotency-key']);
        return json(response, result.replayed ? 200 : 201, result);
      }
      return json(response, 404, { error: 'Route not found' });
    } catch (error) {
      if (error instanceof ShopError) return json(response, error.status, { error: error.message });
      logError(error);
      json(response, 500, { error: 'Internal server error' });
    }
  });
}
