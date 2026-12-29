import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getContact,
  getEducation,
  getExperience,
  getProfile,
  getProject,
  getSkills,
  listProjects,
} from '../src/mcp/tools.js';

function parse(result: { content: [{ text: string }]; isError: boolean }) {
  assert.equal(result.isError, false);
  return JSON.parse(result.content[0].text);
}

test('get_profile returns the published overview and the Prompt Engineer title', () => {
  const profile = parse(getProfile());
  assert.equal(profile.name, 'Sávio Emmanuel');
  assert.equal(profile.currentRole.title, 'Prompt Engineer');
  assert.equal(profile.currentRole.company, 'Monest');
});

test('list_projects returns published projects and can search by stack', () => {
  const all = parse(listProjects(undefined, 8));
  assert.equal(all.length, 4);
  assert.deepEqual(all.map((project: { slug: string }) => project.slug).sort(), [
    'atenaai',
    'projectmatch',
    'teresopolis-explorer',
    'ticketprime',
  ]);
  const fastapi = parse(listProjects('FastAPI', 8));
  assert.equal(fastapi.length, 1);
  assert.equal(fastapi[0].slug, 'atenaai');
  assert.deepEqual(parse(listProjects('no-such-project', 8)), []);
});

test('list_projects matches each query word, ignoring case and accents', () => {
  const both = parse(listProjects('React Python', 8));
  assert.deepEqual(both.map((project: { slug: string }) => project.slug), ['atenaai']);
  const portuguese = parse(listProjects('ingressos', 8));
  assert.deepEqual(portuguese.map((project: { slug: string }) => project.slug), ['ticketprime']);
  const accented = parse(listProjects('Teresópolis', 8));
  assert.deepEqual(accented.map((project: { slug: string }) => project.slug), ['teresopolis-explorer']);
  const folded = parse(listProjects('teresopolis', 8));
  assert.deepEqual(folded.map((project: { slug: string }) => project.slug), ['teresopolis-explorer']);
});

test('get_project returns details or a readable error', () => {
  const project = parse(getProject('atenaai'));
  assert.equal(project.name, 'AtenaAI');
  assert.equal(project.github, 'https://github.com/svfaca/AtenaAi');
  const missing = getProject('missing');
  assert.equal(missing.isError, true);
  assert.match(missing.content[0].text, /No project/);
});

test('get_experience returns Monest as Prompt Engineer', () => {
  const roles = parse(getExperience(undefined));
  assert.equal(roles.length, 1);
  assert.equal(roles[0].title, 'Prompt Engineer');
  assert.equal(roles[0].company, 'Monest');
  assert.deepEqual(parse(getExperience('Acme')), []);
});

test('get_skills returns every group or one category', () => {
  const all = parse(getSkills(undefined));
  assert.equal(all.length, 4);
  const agents = parse(getSkills('ai-and-agents'));
  assert.equal(agents[0].category, 'ai-and-agents');
  assert.ok(agents[0].items.includes('MCP'));
});

test('get_education returns the published degree and certifications', () => {
  const education = parse(getEducation());
  assert.equal(education.education.degree, 'B.Sc. in Computer Science');
  assert.ok(education.certifications.length > 0);
});

test('get_contact returns the public contact links', () => {
  const contact = parse(getContact());
  assert.deepEqual(Object.keys(contact).sort(), ['email', 'github', 'linkedin', 'website']);
  assert.equal(contact.email, 'savioemmanuelsc@gmail.com');
  assert.equal(contact.linkedin, 'https://linkedin.com/in/savio-emmanuel');
  assert.equal(contact.github, 'https://github.com/svfaca');
});
