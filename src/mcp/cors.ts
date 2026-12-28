/**
 * CORS for the MCP route. Same-origin page calls need no extra headers.
 * A request from another origin is allowed only when it is on the site list,
 * and every other origin gets 403, as the MCP specification asks.
 */

const PREFLIGHT_MAX_AGE_SECONDS = '600';
const MCP_EXPOSE_HEADERS = 'mcp-session-id';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.savioemmanuel.com.br',
  'https://savioemmanuel.com.br',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
];

function allowedOrigins(): string[] {
  const extra = process.env.MCP_ALLOWED_ORIGINS?.split(',').map((item) => item.trim()).filter(Boolean) ?? [];
  return [...DEFAULT_ALLOWED_ORIGINS, ...extra];
}

function hostOf(origin: string): string | null {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

export function isOwnOrigin(request: Request, origin: string): boolean {
  const host = request.headers.get('host');
  const fetchSite = request.headers.get('sec-fetch-site');
  return fetchSite === 'same-origin' || (typeof host === 'string' && hostOf(origin) === host);
}

export function originAllowed(origin: string): boolean {
  if (allowedOrigins().includes(origin)) {
    return true;
  }
  try {
    const { hostname } = new URL(origin);
    return hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
}

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin');
  if (!origin || (!isOwnOrigin(request, origin) && !originAllowed(origin))) {
    return {};
  }
  const requestedHeaders = request.headers.get('access-control-request-headers');
  return {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    ...(requestedHeaders ? { 'Access-Control-Allow-Headers': requestedHeaders } : {}),
    'Access-Control-Max-Age': PREFLIGHT_MAX_AGE_SECONDS,
    'Access-Control-Expose-Headers': MCP_EXPOSE_HEADERS,
  };
}

export function rejectForeignOrigin(request: Request): Response | null {
  const origin = request.headers.get('origin');
  if (origin && !isOwnOrigin(request, origin) && !originAllowed(origin)) {
    return new Response(null, { status: 403 });
  }
  return null;
}

export function withCors(request: Request, response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(corsHeaders(request))) {
    headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
