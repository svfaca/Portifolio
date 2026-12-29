/**
 * Local server: static portfolio files plus the MCP route and discovery documents.
 * `npm run dev` starts this so the chat can call /api/mcp without Vercel.
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpRequest } from '../src/mcp/handler.js';
import { handleAiCatalog, handleServerCard } from '../src/mcp/discovery.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT ?? 5173);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

async function readBody(request: import('node:http').IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function toWebRequest(request: import('node:http').IncomingMessage, body: Buffer): Request {
  const host = request.headers.host ?? `localhost:${PORT}`;
  const url = `http://${host}${request.url ?? '/'}`;
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') {
      headers.set(name, value);
    } else if (Array.isArray(value)) {
      headers.set(name, value.join(', '));
    }
  }
  const method = request.method ?? 'GET';
  return new Request(url, {
    method,
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : new Uint8Array(body),
  });
}

async function sendWeb(response: import('node:http').ServerResponse, web: Response) {
  response.statusCode = web.status;
  web.headers.forEach((value, name) => response.setHeader(name, value));
  if (!web.body) {
    response.end();
    return;
  }
  const buffer = Buffer.from(await web.arrayBuffer());
  response.end(buffer);
}

async function serveStatic(pathname: string, response: import('node:http').ServerResponse) {
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = join(ROOT, safe);
  try {
    const info = await stat(filePath);
    if (info.isDirectory()) {
      filePath = join(filePath, 'index.html');
    }
  } catch {
    if (!extname(filePath)) {
      filePath = join(filePath, 'index.html');
    }
  }
  try {
    const body = await readFile(filePath);
    response.writeHead(200, { 'content-type': TYPES[extname(filePath)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
  }
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    const body = await readBody(request);
    const webRequest = toWebRequest(request, body);

    if (url.pathname === '/api/mcp') {
      await sendWeb(response, await handleMcpRequest(webRequest));
      return;
    }
    if (url.pathname === '/mcp/server-card') {
      await sendWeb(response, handleServerCard(webRequest));
      return;
    }
    if (url.pathname === '/.well-known/ai-catalog.json') {
      await sendWeb(response, handleAiCatalog(webRequest));
      return;
    }
    await serveStatic(url.pathname === '/' ? '/index.html' : url.pathname, response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500).end('Server error');
    }
  }
}).listen(PORT, () => {
  console.log(`Portfolio with MCP on http://localhost:${PORT}`);
});
