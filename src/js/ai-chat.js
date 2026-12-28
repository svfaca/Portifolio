import { aiConnectConfig } from '../config/ai-connect.js';
import { chatPolicy } from '../config/chat-policy.js';

const ELEMENTS_SRC = '/assets/vendor/aiconnect/aiconnect-elements.js';
const LOADER_SRC = '/assets/vendor/aiconnect/aiconnect-loader.js';
const MCP_PATH = '/api/mcp';

const COPY = {
  pt: {
    heading: 'Pergunte sobre o Sávio',
    intro: 'Pergunte sobre experiência, projetos e skills. As respostas usam só o perfil publicado.',
    placeholder: 'Pergunte sobre o Sávio',
    launcher: 'Perguntar',
    suggestions: [
      'O que o Sávio faz na Monest?',
      'Quais projetos ele construiu?',
      'Como posso entrar em contato?',
    ],
    toolLabels: {
      get_profile: 'Lendo o perfil',
      list_projects: 'Buscando projetos',
      get_project: 'Lendo um projeto',
      get_experience: 'Lendo a experiência',
      get_skills: 'Lendo as skills',
      get_education: 'Lendo a formação',
      get_contact: 'Lendo os contatos',
    },
  },
  en: {
    heading: 'Ask about Sávio',
    intro: 'Ask about experience, projects and skills. Answers use only the published profile.',
    placeholder: 'Ask about Sávio',
    launcher: 'Ask',
    suggestions: [
      'What does Sávio do at Monest?',
      'Which projects has he built?',
      'How can I contact him?',
    ],
    toolLabels: {
      get_profile: 'Reading the profile',
      list_projects: 'Searching projects',
      get_project: 'Reading a project',
      get_experience: 'Reading experience',
      get_skills: 'Reading skills',
      get_education: 'Reading education',
      get_contact: 'Reading contact links',
    },
  },
};

function pageLanguage() {
  return document.documentElement.lang.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

function syncTheme() {
  const dark = document.documentElement.classList.contains('dark');
  document.documentElement.setAttribute('data-aic-theme', dark ? 'dark' : 'light');
}

function guardsAttribute() {
  return JSON.stringify({
    scope: chatPolicy.scope,
    allowedLinkHosts: chatPolicy.allowedLinkHosts,
    allowedEmails: chatPolicy.allowedEmails,
    denyPatterns: chatPolicy.denyPatterns,
    questionPatterns: chatPolicy.questionPatterns,
    visibleTools: chatPolicy.visibleTools,
    maxInputLength: chatPolicy.maxInputLength,
    safeAnswer: pageLanguage() === 'pt'
      ? 'Posso ajudar com perguntas sobre a experiência, os projetos, as skills, a formação e os contatos públicos do Sávio Emmanuel.'
      : chatPolicy.safeAnswer,
  });
}

function mountChat() {
  if (document.querySelector('aiconnect-chat')) {
    return;
  }

  const copy = COPY[pageLanguage()];
  const chat = document.createElement('aiconnect-chat');
  chat.setAttribute('variant', 'popup');
  chat.setAttribute('mcp', MCP_PATH);
  chat.setAttribute('heading', copy.heading);
  chat.setAttribute('intro', copy.intro);
  chat.setAttribute('placeholder', copy.placeholder);
  chat.setAttribute('launcher-label', copy.launcher);
  chat.setAttribute('system', chatPolicy.instructions);
  chat.setAttribute('suggestions', JSON.stringify(copy.suggestions));
  chat.setAttribute('tool-labels', JSON.stringify(copy.toolLabels));
  chat.setAttribute('guards', guardsAttribute());
  chat.setAttribute('credit', '');
  chat.setAttribute('data-elements-src', ELEMENTS_SRC);
  if (aiConnectConfig.siteKey) {
    chat.setAttribute('site-key', aiConnectConfig.siteKey);
  }
  document.body.append(chat);

  const loader = document.createElement('script');
  loader.src = LOADER_SRC;
  loader.defer = true;
  if (aiConnectConfig.siteKey) {
    loader.dataset.siteKey = aiConnectConfig.siteKey;
  }
  loader.dataset.signInCallback = '/aiconnect/callback.html';
  document.head.append(loader);
}

function start() {
  syncTheme();
  const observer = new MutationObserver(syncTheme);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => mountChat(), { timeout: 2500 });
  } else {
    window.addEventListener('load', () => setTimeout(mountChat, 300), { once: true });
  }
}

start();
