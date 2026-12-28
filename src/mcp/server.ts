import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  getContact,
  getEducation,
  getExperience,
  getProfile,
  getProject,
  getSkills,
  listProjects,
  SKILL_CATEGORIES,
} from './tools';

const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true };

export function buildProfileMcpServer(): McpServer {
  const server = new McpServer({ name: 'savio-emmanuel-portfolio', version: '1.0.0' });

  server.registerTool('get_profile', {
    title: 'Profile overview',
    description:
      'Public overview of Sávio Emmanuel: name, headline, summary, current role, languages and public links. '
      + 'Call this first for a general question. It does not include a phone number or a street address.',
    inputSchema: {},
    annotations: READ_ONLY,
  }, async () => getProfile());

  server.registerTool('list_projects', {
    title: 'List or search projects',
    description:
      'List published portfolio projects, or search them by a word from the name, stack, status or summary. '
      + 'Send only the filters the visitor named. Returns at most 8 short records, each with a slug for get_project. '
      + 'If nothing matches, the answer is [] and a broader query is the next try.',
    inputSchema: {
      query: z.string().max(80).optional()
        .describe('Words to match in a project name, stack, status or summary. Leave it out to list every project.'),
      limit: z.number().int().min(1).max(8).optional()
        .describe('Maximum number of projects to return, from 1 to 8. Leave it out for 8.'),
    },
    annotations: READ_ONLY,
  }, async ({ query, limit }) => listProjects(query, limit ?? 8));

  server.registerTool('get_project', {
    title: 'Project details',
    description:
      'Everything published about one project: summary, highlights, stack, status and public URLs. '
      + 'Use a slug returned by list_projects, such as atenaai or ticketprime.',
    inputSchema: {
      slug: z.string().max(40).describe('Project slug from list_projects, such as atenaai.'),
    },
    annotations: READ_ONLY,
  }, async ({ slug }) => getProject(slug));

  server.registerTool('get_experience', {
    title: 'Work experience',
    description:
      'Published work experience. The current role is Prompt Engineer at Monest. '
      + 'Leave company out to return every published role. If nothing matches, the answer is [].',
    inputSchema: {
      company: z.string().max(40).optional()
        .describe('Company name to filter by, such as Monest. Leave it out for every published role.'),
    },
    annotations: READ_ONLY,
  }, async ({ company }) => getExperience(company));

  server.registerTool('get_skills', {
    title: 'Skills',
    description:
      'Published skills grouped by category. Categories: ai-and-agents, observability, development, integrations. '
      + 'Leave category out to return every group.',
    inputSchema: {
      category: z.enum(SKILL_CATEGORIES).optional()
        .describe('One skill group: ai-and-agents, observability, development or integrations. Leave it out for every group.'),
    },
    annotations: READ_ONLY,
  }, async ({ category }) => getSkills(category));

  server.registerTool('get_education', {
    title: 'Education and certifications',
    description:
      'Published education and selected certifications. UNIFESO appears here only. '
      + 'Call this when the visitor asks about a degree, course or certificate.',
    inputSchema: {},
    annotations: READ_ONLY,
  }, async () => getEducation());

  server.registerTool('get_contact', {
    title: 'Contact links',
    description:
      'Public contact links: email, website, LinkedIn and GitHub. '
      + 'This tool never returns a phone number or a street address.',
    inputSchema: {},
    annotations: READ_ONLY,
  }, async () => getContact());

  return server;
}
