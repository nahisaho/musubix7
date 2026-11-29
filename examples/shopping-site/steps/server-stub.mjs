import { createServer as httpServer } from 'node:http';

export function createServer(shop, { logError = console.error } = {}) {
  return httpServer((request, response) => {
    response.writeHead(501, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ error: 'Not implemented' }));
  });
}
