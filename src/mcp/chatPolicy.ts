/**
 * Server chat policy. Spreads the public page policy and adds deny patterns
 * that must never leave a tool result.
 */

import { chatPolicy, TOOL_NAMES, CHAT_INSTRUCTIONS } from '../config/chat-policy.js';

export { chatPolicy, TOOL_NAMES, CHAT_INSTRUCTIONS };

export const serverPolicy = {
  ...chatPolicy,
  denyPatterns: [
    ...chatPolicy.denyPatterns,
    '99784-3300',
    '997843300',
    '5521997843300',
    '\\+55\\s*21\\s*99784',
  ],
};
