import { handleServerCard } from '../src/mcp/discovery';

export const config = {
  runtime: 'nodejs',
};

export default {
  fetch: handleServerCard,
};

export const GET = handleServerCard;
export const HEAD = handleServerCard;
