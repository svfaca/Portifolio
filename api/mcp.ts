import { handleMcpRequest } from '../src/mcp/handler.js';

export const config = {
  runtime: 'nodejs',
  maxDuration: 30,
};

export default {
  fetch: handleMcpRequest,
};

export const GET = handleMcpRequest;
export const POST = handleMcpRequest;
export const OPTIONS = handleMcpRequest;
export const DELETE = handleMcpRequest;
