import { handleAiCatalog } from '../src/mcp/discovery';

export const config = {
  runtime: 'nodejs',
};

export default {
  fetch: handleAiCatalog,
};

export const GET = handleAiCatalog;
export const HEAD = handleAiCatalog;
