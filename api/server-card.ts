import { handleServerCard } from '../src/mcp/discovery.js';

export const config = {
  runtime: 'nodejs',
};

export default {
  fetch: handleServerCard,
};

export const GET = handleServerCard;
export const HEAD = handleServerCard;
