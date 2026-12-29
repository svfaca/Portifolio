import { checkToolResult } from '@tensorpass/aiconnect/guards';
import {
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECT_SLUGS,
  CERTIFICATIONS,
  projectBySlug,
  searchProjects,
  skillsFor,
  SKILL_CATEGORIES,
  type SkillCategory,
} from './profile.js';
import { chatPolicy } from '../config/chat-policy.js';

const MAX_RESULT_BYTES = 20_000;

export type ToolTextResult = {
  content: [{ type: 'text'; text: string }];
  isError: boolean;
};

const text = (value: string, isError = false): ToolTextResult => ({
  content: [{ type: 'text', text: value }],
  isError,
});

export function checkedJson(value: unknown): ToolTextResult {
  const payload = JSON.stringify(value);
  if (payload.length > MAX_RESULT_BYTES) {
    return text('This result is not available.', true);
  }
  return checkToolResult(payload, chatPolicy).ok
    ? text(payload)
    : text('This result is not available.', true);
}

export function getProfile() {
  return checkedJson(PROFILE);
}

export function listProjects(query: string | undefined, limit: number) {
  return checkedJson(searchProjects(query, limit));
}

export function getProject(slug: string) {
  const project = projectBySlug(slug);
  if (!project) {
    return text(`No project with slug ${slug}. Use a slug returned by list_projects.`, true);
  }
  const { searchText: _searchText, ...published } = project;
  return checkedJson(published);
}

export function getExperience(company: string | undefined) {
  const needle = company?.trim().toLowerCase();
  const matches = needle
    ? EXPERIENCE.filter((entry) => entry.company.toLowerCase().includes(needle))
    : [...EXPERIENCE];
  return checkedJson(matches);
}

export function getSkills(category: SkillCategory | undefined) {
  return checkedJson(skillsFor(category));
}

export function getEducation() {
  return checkedJson({ education: EDUCATION, certifications: CERTIFICATIONS });
}

export function getContact() {
  return checkedJson({
    email: CONTACT.email,
    website: CONTACT.website,
    linkedin: CONTACT.linkedin,
    github: CONTACT.github,
  });
}

export const PROJECT_SLUG_SET = new Set<string>(PROJECT_SLUGS);
export { SKILL_CATEGORIES };
