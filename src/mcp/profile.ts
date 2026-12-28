/**
 * Public facts the chat may use. Every field is taken from the published
 * portfolio or from Sávio's English resume.
 */

export const CONTACT = {
  email: 'savioemmanuelsc@gmail.com',
  website: 'https://savioemmanuel.com.br',
  linkedin: 'https://linkedin.com/in/savio-emmanuel',
  github: 'https://github.com/svfaca',
} as const;

export const PROFILE = {
  name: 'Sávio Emmanuel',
  location: 'Teresópolis, RJ',
  headline: 'Applied AI engineering focused on AI agents in production: tool calling, evals and observability.',
  summary:
    'Applied AI engineering focused on AI agents in production. At Monest he builds and evaluates conversational agents at the scale of millions of interactions: tool calling, datasets and evals, observability with Langfuse and New Relic, and alerts for failures that used to be silent. He works with Python, LLMs and prompt engineering. He also develops AtenaAI, an educational AI platform in beta.',
  currentRole: {
    title: 'Prompt Engineer',
    company: 'Monest',
    arrangement: 'Remote',
    start: '03/2026',
    end: 'Present',
  },
  languages: [
    { name: 'Portuguese', level: 'Native' },
    { name: 'English', level: 'Upper-Intermediate' },
  ],
  links: CONTACT,
} as const;

export const EXPERIENCE = [
  {
    company: 'Monest',
    title: 'Prompt Engineer',
    arrangement: 'Remote',
    start: '03/2026',
    end: 'Present',
    promoted: '12/2026',
    summary:
      'Builds and evaluates conversational AI agents in production, used in millions of interactions: tool calling, datasets and evals, and observability with Langfuse and New Relic.',
    highlights: [
      'Redesigned the agents\' error alert to trigger per conversation instead of by volume: it began surfacing 74% of previously invisible failures and reduced alert noise by 74%.',
      'Turned a queue error that used to fail silently into a New Relic alert: the alert surfaced 356 failures in 30 days that were previously invisible.',
      'Investigated the root cause of failures in a critical agent tool and implemented the fix: the failure rate dropped from 4.75% to about 1%, meaning about 16,000 calls per month stopped failing.',
      'Through on-call and observability work, identified the post-service alert pattern and, once the preventive guard was validated, rolled it out to all agents: those alerts dropped from 28% to 4% of the total.',
      'Helped lead the migration of flows to a chained-tools architecture: 58 flows migrated, about a third of them by him, with 15 team members contributing; he built the migration skill, the CI validation and the team training.',
      'Built an internal MCP server for an agent evaluation lab (configuring scenarios, judges and prompts, running evaluations and interpreting results) and an automated daily report of queues and errors, now used by the team.',
    ],
    url: 'https://startupi.com.br/monest-apresenta-ia-que-negocia-dividas/',
  },
] as const;

export const PROJECTS = [
  {
    slug: 'atenaai',
    name: 'AtenaAI',
    period: '12/2025 – Present',
    status: 'In beta',
    summary:
      'Educational AI platform built to teach, not replace. AI mentoring personalized to each student\'s profile, token-by-token streaming (SSE), real-time classroom chat (WebSocket) with @atenaai, memory through automatic summaries of long conversations, and AI-generated pedagogical reports.',
    highlights: [
      'AI mentoring personalized by the student profile, with token-by-token streaming responses (SSE).',
      'Real-time classroom chat (WebSocket) with @atenaai, memory through automatic summaries of long conversations, and AI-generated pedagogical reports.',
      'Prompt-injection protection, JWT with token versioning, CSRF and rate limiting. In beta; it was the project that brought him into the AI field.',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    url: 'https://atenaai.savioemmanuel.com.br',
    page: 'https://savioemmanuel.com.br/AtenaAI/',
    github: 'https://github.com/svfaca/AtenaAi',
    searchText: 'plataforma educacional mentoria aluno streaming sala memoria relatorios',
  },
  {
    slug: 'teresopolis-explorer',
    name: 'Teresópolis Explorer',
    period: '12/2026',
    status: 'In development',
    summary:
      'Interactive 3D map of tourist attractions and notable places in Teresópolis, built with Three.js and Google Photorealistic 3D Tiles via Cesium ion.',
    highlights: [
      'Copernicus GLO-30 terrain refined with IBGE contour lines, buildings and roads from OpenStreetMap, and a custom UTM transformation to align everything.',
      'Horizontal difference of 1 to 4 m compared with the reference scene; each data item shows its source, and estimates are labeled as estimates.',
      'Works on mobile. In development.',
    ],
    stack: ['Three.js', 'Cesium ion', 'Google Photorealistic 3D Tiles', 'Copernicus GLO-30', 'IBGE', 'OpenStreetMap'],
    url: 'https://svfaca.github.io/teresopolis-explorer/',
    github: 'https://github.com/svfaca/teresopolis-explorer',
    searchText: 'exploracao mapa pontos turisticos terreno predios vias celular',
  },
  {
    slug: 'projectmatch',
    name: 'ProjectMatch',
    period: '06/2026',
    status: 'In development',
    summary:
      'App that connects project creators and developers to build projects together. Web and mobile version with Expo and React Native, with Google sign-in via Firebase.',
    highlights: [
      'Onboarding with a role choice (builder or creator) and dedicated screens for each role.',
      'Firestore rules that control access by role and ownership for users, projects and matches.',
      'In development: the project feed and matches still use sample data.',
    ],
    stack: ['Expo', 'React Native', 'Firebase', 'Firestore Rules'],
    url: 'https://github.com/svfaca/projectmatch',
    github: 'https://github.com/svfaca/projectmatch',
    searchText: 'aplicativo criadores desenvolvedores projetos login',
  },
  {
    slug: 'ticketprime',
    name: 'TicketPrime',
    period: '2026',
    status: 'Deployed',
    summary:
      'Ticketing platform for niche events such as musicals, cinema, other events and trips, built as a group project with ASP.NET Core, PostgreSQL and JWT.',
    highlights: [
      'On the frontend, he worked on the event hero and carousel, the "My tickets" section, post-login redirect by account type, and the category pages.',
      'He also made adjustments to the API, the database and the deployment.',
      'Deployed, with the frontend on Vercel and the API on Railway.',
    ],
    stack: ['ASP.NET Core', 'PostgreSQL', 'JWT', 'JavaScript'],
    url: 'https://ticketprime.vercel.app',
    github: 'https://github.com/svfaca/DevsMentais-TicketPrime',
    searchText: 'plataforma ingressos eventos musicais cinema viagens',
  },
] as const;

export const SKILL_CATEGORIES = [
  'ai-and-agents',
  'observability',
  'development',
  'integrations',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SKILLS: Record<SkillCategory, { title: string; items: string[] }> = {
  'ai-and-agents': {
    title: 'AI and agents',
    items: [
      'LLMs',
      'AI agents',
      'tool calling',
      'MCP',
      'prompt engineering',
      'agent evaluation (evals, LLM-as-judge)',
      'evaluation datasets',
      'Claude Code',
      'LangGraph',
      'RAG',
      'vector databases',
      'prompt-injection protection',
      'streaming responses (SSE)',
    ],
  },
  observability: {
    title: 'Observability and operations',
    items: ['alerts', 'on-call', 'root cause analysis', 'LangSmith', 'Langfuse', 'New Relic', 'Metabase'],
  },
  development: {
    title: 'Development',
    items: [
      'Python',
      'FastAPI',
      'TypeScript',
      'JavaScript',
      'React',
      'Next.js',
      'C#/.NET',
      'PostgreSQL',
      'SQL',
      'MySQL',
      'MongoDB',
      'Docker',
      'Git',
      'GitHub Actions',
      'React Native (Expo)',
      'Three.js',
      'Tailwind',
      'WebSocket',
      'JWT',
    ],
  },
  integrations: {
    title: 'Integrations',
    items: ['REST APIs', 'LLM APIs'],
  },
};

export const EDUCATION = {
  school: 'UNIFESO, Centro Universitário Serra dos Órgãos',
  degree: 'B.Sc. in Computer Science',
  start: '01/2024',
  expected: '2028',
  note: 'Currently in the 6th semester, focused on applied AI and software engineering.',
  courses: [
    { name: 'Cybersecurity in the Age of AI', institution: 'UNIFESO', year: '2025' },
    { name: 'Introduction to Data Science', institution: 'IE University', year: '2025' },
    { name: 'Data Analysis with Power BI', institution: 'Senac RJ', year: '2023' },
  ],
} as const;

export const CERTIFICATIONS = [
  { name: 'Creating My First Web System', institution: 'PUC-Rio', date: '07/2025' },
  { name: 'Developing Your First Low-Code Solution', institution: 'PUC-Rio', date: '07/2025' },
  { name: 'Microcontrollers Applied to Mobile Robotics', institution: 'UNIFESO', date: '10/2025' },
  { name: 'Autonomous Aerial Drones: Programming and Embedded Systems', institution: 'UNIFESO', date: '10/2025' },
  { name: 'Cybersecurity in the Age of Artificial Intelligence', institution: 'UNIFESO', date: '10/2025' },
  { name: 'Productivity in the Age of Generative AI', institution: 'PUC-Rio', date: '07/2025' },
  { name: 'EF SET 51/100 (B2 Independent)', institution: 'EF SET', date: '11/2024' },
  { name: 'Technical English', institution: 'UNIFESO', date: '06/2025' },
  { name: 'LGPD', institution: 'Fundação Bradesco', date: '10/2024' },
] as const;

export const PROJECT_SLUGS = PROJECTS.map((project) => project.slug);

export function projectBySlug(slug: string) {
  return PROJECTS.find((project) => project.slug === slug);
}

export function foldSearchText(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function searchWords(query: string) {
  return foldSearchText(query).split(/[^a-z0-9]+/).filter(Boolean);
}

function projectHaystack(project: (typeof PROJECTS)[number]) {
  return foldSearchText([
    project.slug,
    project.name,
    project.summary,
    project.status,
    project.searchText,
    ...project.stack,
    ...project.highlights,
  ].join(' '));
}

export function searchProjects(query: string | undefined, limit: number) {
  const words = query ? searchWords(query) : [];
  const matches = words.length
    ? PROJECTS.filter((project) => {
        const haystack = projectHaystack(project);
        return words.every((word) => haystack.includes(word));
      })
    : [...PROJECTS];
  return matches.slice(0, limit).map((project) => ({
    slug: project.slug,
    name: project.name,
    period: project.period,
    status: project.status,
    summary: project.summary,
    stack: project.stack,
    url: project.url,
  }));
}

export function skillsFor(category: SkillCategory | undefined) {
  if (!category) {
    return SKILL_CATEGORIES.map((key) => ({ category: key, ...SKILLS[key] }));
  }
  return [{ category, ...SKILLS[category] }];
}
