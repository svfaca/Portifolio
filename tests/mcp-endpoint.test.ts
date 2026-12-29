import assert from 'node:assert/strict';
import test from 'node:test';
import { McpToolSource } from '@tensorpass/aiconnect';
import { handleMcpRequest } from '../src/mcp/handler.js';
import { handleAiCatalog, handleServerCard } from '../src/mcp/discovery.js';

const MCP_URL = 'http://localhost:5173/api/mcp';
let nextId = 1;

async function rpc(method: string, params: Record<string, unknown> = {}, address = '198.51.100.10') {
  const response = await handleMcpRequest(new Request(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'x-real-ip': address,
      host: 'localhost:5173',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, params }),
  }));
  return response;
}

async function rpcResult(method: string, params: Record<string, unknown> = {}, address?: string) {
  const response = await rpc(method, params, address);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/event-stream/);
  const data = (await response.text()).split('\n').find((line) => line.startsWith('data: '));
  assert.ok(data, 'the stream carries the answer');
  return JSON.parse(data.slice('data: '.length)).result;
}

test('initialize answers with the portfolio server and no session', async () => {
  const result = await rpcResult('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'test', version: '0' },
  }, '198.51.100.11');
  assert.equal(result.serverInfo.name, 'savio-emmanuel-portfolio');
});

test('the list holds the read-only profile tools', async () => {
  const { tools } = await rpcResult('tools/list', {}, '198.51.100.12');
  assert.deepEqual(tools.map((tool: { name: string }) => tool.name), [
    'get_profile',
    'list_projects',
    'get_project',
    'get_experience',
    'get_skills',
    'get_education',
    'get_contact',
  ]);
  for (const tool of tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.openWorldHint, false);
  }
});

test('a tool call returns published JSON', async () => {
  const result = await rpcResult('tools/call', {
    name: 'get_experience',
    arguments: { company: 'Monest' },
  }, '198.51.100.13');
  assert.equal(result.isError, false);
  const roles = JSON.parse(result.content[0].text);
  assert.equal(roles[0].title, 'Prompt Engineer');
});

test('McpToolSource lists and calls the route handler', async () => {
  const tools = new McpToolSource(MCP_URL, 'test', {
    fetch: (url, init) => handleMcpRequest(new Request(url, init)),
    announce: false,
  });
  const listed = await tools.listTools();
  assert.ok(listed.some((tool) => tool.name === 'get_contact'));
  const answer = await tools.callTool('get_contact', {});
  assert.match(String(answer), /savioemmanuelsc@gmail.com/);
});

test('GET and DELETE get 405', async () => {
  const get = await handleMcpRequest(new Request(MCP_URL, { method: 'GET' }));
  const del = await handleMcpRequest(new Request(MCP_URL, { method: 'DELETE' }));
  assert.equal(get.status, 405);
  assert.equal(del.status, 405);
});

test('a foreign origin gets 403 and an allowed origin gets CORS headers', async () => {
  const blocked = await handleMcpRequest(new Request(MCP_URL, {
    method: 'POST',
    headers: {
      origin: 'https://evil.example',
      host: 'www.savioemmanuel.com.br',
      'content-type': 'application/json',
      'x-real-ip': '198.51.100.14',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
  }));
  assert.equal(blocked.status, 403);

  const allowed = await handleMcpRequest(new Request(MCP_URL, {
    method: 'OPTIONS',
    headers: {
      origin: 'https://www.savioemmanuel.com.br',
      host: 'www.savioemmanuel.com.br',
      'access-control-request-headers': 'content-type, mcp-protocol-version',
    },
  }));
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://www.savioemmanuel.com.br');
});

test('an address past its limit gets 429 with Retry-After', async () => {
  const ping = () => JSON.stringify({ jsonrpc: '2.0', id: nextId++, method: 'ping' });
  for (let count = 1; count <= 60; count += 1) {
    const response = await handleMcpRequest(new Request(MCP_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'x-real-ip': '198.51.100.70',
      },
      body: ping(),
    }));
    assert.equal(response.status, 200, `request ${count} of 60 passes`);
    await response.text();
  }
  const refused = await handleMcpRequest(new Request(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'x-real-ip': '198.51.100.70',
    },
    body: ping(),
  }));
  assert.equal(refused.status, 429);
  assert.ok(Number(refused.headers.get('retry-after')) >= 1);
});

test('a body over 16 KB gets 413', async () => {
  const message = JSON.stringify({ jsonrpc: '2.0', id: nextId++, method: 'ping' });
  const body = message + ' '.repeat(16_385 - Buffer.byteLength(message));
  const refused = await handleMcpRequest(new Request(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'x-real-ip': '198.51.100.80',
    },
    body,
  }));
  assert.equal(refused.status, 413);
});

test('discovery documents point at /api/mcp', async () => {
  const card = handleServerCard(new Request('https://www.savioemmanuel.com.br/mcp/server-card', {
    headers: { host: 'www.savioemmanuel.com.br', 'x-forwarded-proto': 'https' },
  }));
  const catalog = handleAiCatalog(new Request('https://www.savioemmanuel.com.br/.well-known/ai-catalog.json'));
  assert.equal(card.status, 200);
  assert.equal(catalog.status, 200);
  const cardJson = await card.json();
  assert.equal(cardJson.remotes[0].url, 'https://www.savioemmanuel.com.br/api/mcp');
});
