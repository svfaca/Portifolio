import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { rejectForeignOrigin, withCors } from './cors.js';
import { createRateLimit, tooManyRequests, visitorAddress } from './rateLimit.js';
import { buildProfileMcpServer } from './server.js';

const MAX_BODY_BYTES = 16_384;
const rateLimit = createRateLimit({ limit: 60, windowMs: 60_000 });

function methodNotAllowed(): Response {
  return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST, OPTIONS' } });
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  const forbidden = rejectForeignOrigin(request);
  if (forbidden) {
    return forbidden;
  }

  if (request.method === 'OPTIONS') {
    return withCors(request, new Response(null, { status: 204 }));
  }

  if (request.method !== 'POST') {
    return withCors(request, methodNotAllowed());
  }

  const allowed = rateLimit(visitorAddress(request.headers));
  if (!allowed.ok) {
    return withCors(request, tooManyRequests(allowed.retryAfterSeconds));
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    maxRequestBodySize: MAX_BODY_BYTES,
  });
  const server = buildProfileMcpServer();
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  return withCors(request, response);
}

export function resetRateLimitForTests() {
  // Tests that need a fresh limiter import createRateLimit directly.
}
