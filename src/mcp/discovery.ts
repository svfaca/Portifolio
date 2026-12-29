export const MCP_PATH = '/api/mcp';
export const SERVER_CARD_PATH = '/mcp/server-card';
export const AI_CATALOG_PATH = '/.well-known/ai-catalog.json';
export const SERVER_CARD_TYPE = 'application/mcp-server-card+json';
export const AI_CATALOG_TYPE = 'application/ai-catalog+json';

const SERVER_CARD_SCHEMA = 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json';

export function requestOrigin(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  const scheme = forwarded === 'http' || forwarded === 'https'
    ? forwarded
    : new URL(request.url).protocol.replace(':', '');
  const host = request.headers.get('host')?.trim() ?? '';
  if (host && !/[\s/@?#\\]/.test(host)) {
    try {
      return new URL(`${scheme}://${host}`).origin;
    } catch {
      // Fall through to the request URL.
    }
  }
  return new URL(request.url).origin;
}

export function serverCard(origin: string) {
  return {
    $schema: SERVER_CARD_SCHEMA,
    name: 'savioemmanuel.com.br/portfolio',
    title: 'Sávio Emmanuel portfolio',
    version: '1.0.0',
    description: 'Read-only tools for Sávio Emmanuel\'s published experience, projects, skills and contact links.',
    remotes: [{ type: 'streamable-http', url: new URL(MCP_PATH, origin).href }],
  };
}

export function aiCatalog() {
  return {
    specVersion: '1.0',
    entries: [
      {
        identifier: 'urn:air:savioemmanuel.com.br:mcp:portfolio',
        type: SERVER_CARD_TYPE,
        url: SERVER_CARD_PATH,
      },
    ],
  };
}

export function handleServerCard(request: Request): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const body = `${JSON.stringify(serverCard(requestOrigin(request)), null, 2)}\n`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: { 'content-type': `${SERVER_CARD_TYPE}; charset=utf-8` },
  });
}

export function handleAiCatalog(request: Request): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const body = `${JSON.stringify(aiCatalog(), null, 2)}\n`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: { 'content-type': `${AI_CATALOG_TYPE}; charset=utf-8` },
  });
}
