// Server-only policy for the hardening pentest. The page never imports this file.
import { chatPolicy } from '../config/chat-policy.js';

export const chatPolicyWithSecrets = {
  ...chatPolicy,
  denyPatterns: [
    ...chatPolicy.denyPatterns,
    '99784-3300',
    '997843300',
    '5521997843300',
    '\\+55\\s*21\\s*99784',
  ],
};

export { chatPolicyWithSecrets as chatPolicy };
export default chatPolicyWithSecrets;
