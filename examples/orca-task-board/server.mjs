import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBoard, BoardError } from './board.mjs';

async function jsonBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 8192) throw new BoardError('request too large', 413);
    chunks.push(chunk);
  }
  let value;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new BoardError('invalid JSON');
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BoardError('expected JSON object');
  return value;
}

export function makeServer(board) {
  const html = readFileSync(new URL('./index.html', import.meta.url));
  return createServer(async (request, response) => {
    const reply = (status, value) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify(value));
    };
    try {
      const url = new URL(request.url, 'http://localhost');
      if (request.method === 'GET' && url.pathname === '/') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(html);
      } else if (request.method === 'GET' && url.pathname === '/api/tasks') {
        reply(200, board.list(url.searchParams.get('status') ?? 'all'));
      } else if (request.method === 'POST' && url.pathname === '/api/tasks') {
        reply(201, board.create((await jsonBody(request)).title));
      } else if (request.method === 'PATCH' && /^\/api\/tasks\/[^/]+$/.test(url.pathname)) {
        reply(200, board.transition(url.pathname.split('/').at(-1), (await jsonBody(request)).status));
      } else {
        reply(404, { error: 'route not found' });
      }
    } catch (error) {
      if (error instanceof BoardError) reply(error.status, { error: error.message });
      else {
        console.error('task board request failed:', error);
        reply(500, { error: 'Unable to save or read tasks; check server log' });
      }
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 0);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT must be an integer 0–65535');
  const server = makeServer(openBoard(resolve(process.env.BOARD_FILE ?? 'tasks.json')));
  server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}`));
}
