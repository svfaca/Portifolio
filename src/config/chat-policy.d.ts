export const TOOL_NAMES: string[];
export const CHAT_INSTRUCTIONS: string;
export const chatPolicy: {
  instructions: string;
  scope: string;
  allowedLinkHosts: string[];
  allowedEmails: string[];
  denyPatterns: string[];
  withholdPatterns: string[];
  questionPatterns: string[];
  visibleTools: string[];
  maxInputLength: number;
  safeAnswer: string;
  sampleQuestions: string[];
};
