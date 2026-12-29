/**
 * Loads the MCP function the way Vercel's Node runtime does: compile the
 * TypeScript entry to JavaScript, then import that file with plain Node and
 * call initialize and tools/list. Extensionless relative imports fail here.
 */

import { spawnSync } from 'node:child_process';
import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.vercel-fn-check');

await rm(outDir, { recursive: true, force: true });

const compiled = spawnSync(
  process.execPath,
  [join(root, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.vercel-fn.json'],
  { cwd: root, encoding: 'utf8' },
);
if (compiled.status !== 0) {
  process.stderr.write(compiled.stdout);
  process.stderr.write(compiled.stderr);
  process.exit(compiled.status ?? 1);
}

await mkdir(join(outDir, 'src/config'), { recursive: true });
await cp(join(root, 'src/config/chat-policy.js'), join(outDir, 'src/config/chat-policy.js'));

const entry = pathToFileURL(join(outDir, 'api/mcp.js')).href;
const loaded = await import(entry);
const handler = loaded.POST ?? loaded.default?.fetch;
if (typeof handler !== 'function') {
  throw new Error('Compiled api/mcp.js does not export a request handler.');
}

async function rpc(method, params = {}) {
  const response = await handler(new Request('https://example.com/api/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      host: 'example.com',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  }));
  if (response.status !== 200) {
    throw new Error(`${method} returned HTTP ${response.status}`);
  }
  const text = await response.text();
  const data = text.split('\n').find((line) => line.startsWith('data: '));
  if (!data) {
    throw new Error(`${method} did not return an MCP event stream.`);
  }
  return JSON.parse(data.slice('data: '.length)).result;
}

const initialized = await rpc('initialize', {
  protocolVersion: '2025-06-18',
  capabilities: {},
  clientInfo: { name: 'vercel-fn-check', version: '0' },
});
if (initialized.serverInfo?.name !== 'savio-emmanuel-portfolio') {
  throw new Error('initialize did not return the portfolio MCP server.');
}

const listed = await rpc('tools/list');
const names = (listed.tools ?? []).map((tool) => tool.name);
if (!names.includes('get_profile') || !names.includes('list_projects')) {
  throw new Error(`tools/list returned ${names.join(', ') || 'no tools'}.`);
}

console.log(`Vercel function check passed: ${names.length} tools`);
