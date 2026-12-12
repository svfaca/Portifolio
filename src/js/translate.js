// src/js/translate.js
// Sistema simples de tradução manual PT/EN

import { applyLocalizedSeo, getLanguageFromPath, getPageKey, PAGE_ROUTES } from './seo.js';

const translations = {
  pt: {
    // Certificações (nomes)
    'cert.nome.bacharelado_ciencia_computacao': 'Bacharelado em Ciência da Computação',
    'cert.nome.intro_ciencia_dados': 'Introdução a Ciência de Dados',
    'cert.nome.analise_dados_powerbi': 'ANÁLISE DE DADOS COM POWER BI',
    'cert.nome.primeiro_sistema_web': 'Criando Meu Primeiro Sistema Web',
    'cert.nome.primeira_solucao_lowcode': 'Desenvolvendo sua Primeira Solução Low-Code',
    'cert.nome.microcontroladores_robotica': 'MICROCONTROLADORES APLICADOS À ROBÓTICA MÓVEL',
    'cert.nome.drones_autonomos': 'DRONES AÉREOS AUTÔNOMOS: PROGRAMAÇÃO E SISTEMAS EMBARCADOS',
    'cert.nome.seguranca_cibernetica_ia': 'SEGURANÇA CIBERNÉTICA NA ERA DA INTELIGÊNCIA ARTIFICIAL',
    'cert.nome.fundamentos_lowcode': 'Conceitos Fundamentais para um Desenvolvedor de Software Low-Code',
    'cert.nome.intro_desenvolvimento_lowcode': 'Conceitos Introdução a um processo de Desenvolvimento Low-Code',
    'cert.nome.produtividade_ia': 'Produtividade na Era da IA Generativa',
    'cert.nome.escrita_ia': 'A Escrita Apoiada por IA',
    'cert.nome.profissional_ia': 'O Profissional Apoiado por IA',
    'cert.nome.efset_b2': 'Certificado oficial EF SET 51/100 (B2 Independente)',
    'cert.nome.ingles_tecnico': 'CURSO DE EXTENSÃO: INGLÊS TÉCNICO',
    'cert.nome.excel_basico': 'MICROSOFT EXCEL - BÁSICO',
    'cert.nome.lgpd': 'Lei Geral de Proteção de Dados (LGPD)',
    'cert.nome.softskills_ti': 'Habilidades não-técnicas necessárias para um Profissional de TI',
    'cert.nome.suporte_basico_vida': 'Suporte Básico de Vida (Primeiros Socorros)',
    'cert.nome.auxiliar_administrativo': 'AUXILIAR ADMINISTRATIVO',
    'dev.skill.ia': 'Inteligência Artificial',
    'cert.btn.vercertificado': '📄 Ver Certificado',
    'cert.btn.vermais': 'Ver mais',
    'cert.btn.vermenos': 'Ver menos',
    'cert.categoria.tecnologia': 'Tecnologia & Computação',
    'cert.categoria.ia': 'Inteligência Artificial',
    'cert.categoria.idiomas': 'Idiomas',
    'cert.categoria.ferramentas': 'Ferramentas & Conformidade',
    'cert.categoria.softskills': 'Soft Skills',
    'cert.categoria.outros': 'Outros',
    'menu.sobre': 'Sobre',
    'menu.skills': 'Skills',
    'menu.projetos': 'Projetos',
    'menu.certificacoes': 'Certificações',
    'menu.contato': 'Contato',
    'hero.hello': 'OLÁ',
    'hero.name': 'Olá, eu sou ',
    'hero.profession': 'Engenharia de IA aplicada | Agentes de IA em produção',
    'hero.downloadcv': 'BAIXAR CV',
    'btn.curriculo': 'VER CURRÍCULO',
    'hero.sobre': 'Na Monest, construo e avalio agentes de IA em produção: tool calling, evals e observabilidade. Também sou criador do AtenaAI, plataforma educacional em que a IA ensina em vez de substituir.',
    'hero.disponivel': 'Prompt Engineer na Monest',
    'hero.verprojetos': 'VER PROJETOS',
    'projetos.monest.nivel.junior': 'Júnior (03/2026 – 12/2026)',
    'projetos.monest.nivel.pleno': 'Pleno (desde 12/2026)',
    'projetos.monest.pleno.desc': 'Promovido a Pleno em dezembro de 2026.',
    'projetos.label.problema': 'Problema:',
    'projetos.label.abordagem': 'Abordagem:',
    'projetos.label.resultado': 'Resultado:',
    'projetos.monest.problema': 'Na Monest, os agentes conversacionais operam em escala de milhões de interações, onde a falha de uma ferramenta crítica ou um erro que acontece em silêncio pode se repetir sem aparecer nas métricas de volume. Manter esses agentes confiáveis em produção exige tool calling confiável, avaliação (evals) e observabilidade.',
    'projetos.monest.abordagem': 'Alertas por conversa, em vez de por volume. Correção da causa raiz de uma ferramenta crítica. No on-call e na observabilidade, identificação do padrão de alertas de pós-atendimento e, depois que validamos o guard preventivo, implementação em todos os agentes. Migração dos fluxos para ferramentas encadeadas, com skill de migração, validação em CI e capacitação do time. Alerta no New Relic para um erro de fila que antes falhava em silêncio, servidor MCP para um laboratório interno de avaliação e relatório diário automatizado.',
    'projetos.monest.resultado': '74% das falhas antes invisíveis passaram a ser detectadas, com ruído de alertas 74% menor. Falha de uma ferramenta crítica: de 4,75% para cerca de 1% (cerca de 16 mil chamadas por mês). No on-call e na observabilidade, identifiquei o padrão de alertas de pós-atendimento e, depois que validamos o guard preventivo, implementei em todos os agentes: a participação desses alertas caiu de 28% para 4%. 58 fluxos migrados, cerca de um terço por mim, com 15 pessoas contribuindo. Transformei em alerta no New Relic um erro de fila que antes falhava em silêncio: o alerta revelou 356 falhas em 30 dias que antes eram invisíveis.',
    'projetos.atenaai.periodo': '12/2025 – atual',
    'projetos.atenaai.problema': 'Como usar IA generativa no ambiente acadêmico sem comprometer o aprendizado real.',
    'projetos.atenaai.abordagem': 'Plataforma educacional de IA com o propósito de "ensinar, não substituir": mentoria por IA personalizada pelo perfil do aluno, streaming token a token (SSE), chat de sala em tempo real (WebSocket) com @atenaai, memória por resumos automáticos de conversas longas e relatórios pedagógicos gerados por IA. Proteção contra prompt injection, JWT com versionamento de token, CSRF e rate limiting. Next.js, React e TypeScript; Python, FastAPI e PostgreSQL, com Docker.',
    'projetos.atenaai.resultado': 'Em beta, em desenvolvimento. O AtenaAI foi o projeto que me levou para a área de IA.',
    'projetos.explorer.title': 'Teresópolis Explorer',
    'projetos.explorer.periodo': '12/2026',
    'projetos.explorer.problema': 'Faltava uma forma de representar em 3D, de maneira navegável, os pontos turísticos e notáveis de Teresópolis.',
    'projetos.explorer.abordagem': 'Mapa 3D interativo em Three.js, com Google Photorealistic 3D Tiles via Cesium ion, terreno Copernicus GLO-30 refinado pelas curvas de nível do IBGE, prédios e vias do OpenStreetMap e uma transformação UTM própria para alinhar tudo.',
    'projetos.explorer.resultado': 'Diferença horizontal de 1 a 4 m em relação à cena de referência. Cada dado mostra sua fonte, e o que é estimado aparece marcado como estimado. Funciona no celular. Em desenvolvimento.',
    'projetos.explorer.link': 'Ver demo',
    'projetos.projectmatch.title': 'ProjectMatch',
    'projetos.projectmatch.periodo': '06/2026',
    'projetos.projectmatch.problema': 'Criadores de projetos e desenvolvedores nem sempre encontram uns aos outros para tirar ideias do papel.',
    'projetos.projectmatch.abordagem': 'App web e mobile com Expo e React Native, login com Google via Firebase e escolha de papel (builder ou criador). As regras do Firestore controlam o acesso por papel e por dono em usuários, projetos e matches.',
    'projetos.projectmatch.resultado': 'Login, onboarding por papel e criação de projetos funcionando com o Firebase. O feed de projetos e os matches ainda usam dados de exemplo. Em desenvolvimento.',
    'projetos.projectmatch.link': 'Ver no GitHub',
    'projetos.ticketprime.title': 'TicketPrime',
    'projetos.ticketprime.periodo': '2026',
    'projetos.ticketprime.problema': 'Uma plataforma de venda de ingressos para eventos de nicho, como musicais, cinema, eventos diversos e viagens, feita em grupo com ASP.NET Core, PostgreSQL e JWT.',
    'projetos.ticketprime.abordagem': 'Projeto em grupo. Trabalhei principalmente no frontend: o hero e o carrossel de eventos, a seção "Meus ingressos", o redirecionamento após o login por tipo de conta e as páginas por categoria. Também fiz ajustes na API, no banco e no deploy.',
    'projetos.ticketprime.resultado': 'Plataforma publicada, com frontend na Vercel e API no Railway.',
    'projetos.ticketprime.link': 'Ver demo',
    'projetos.ticketprime.github': 'Ver no GitHub',
    'skills.ai.datasets': 'Datasets de avaliação',
    'skills.ai.monitor': 'Monitoramento de agentes',
    'skills.ai.toolcalling': 'Tool calling',
    'sobre.titulo': 'Sobre Mim',
    'btn.conheca': 'CONHEÇA',
    'sobre.desc': 'Engenharia de IA aplicada, com foco em agentes de IA em produção. Na Monest, construo e avalio agentes conversacionais usados em milhões de interações, trabalhando com tool calling, datasets e evals e observabilidade com Langfuse e New Relic.',
    'sobre.desc2': 'Também sou criador do AtenaAI, plataforma educacional de IA com o propósito de ensinar, não substituir, e o projeto que me trouxe para a área. Curso o 6º período de Ciência da Computação no UNIFESO, com foco em IA aplicada e engenharia de software.',
    'skills.titulo': 'Stack Técnica',
    'skills.iadados': 'IA & Automação',
    'skills.ai.title': 'Avaliação & Observabilidade',
    'skills.backend.title': 'Back-End',
    'skills.fullstack.title': 'Fullstack',
    'skills.llmapis': 'Integração com APIs de LLM',
    'skills.engprompt': 'Engenharia de Prompt',
    'skills.ai.eval': 'Avaliação de agentes (evals)',
    'skills.frontend': 'Front-End Complementar',
    'projetos.titulo': 'Experiências & Projetos',
    'projetos.desc': 'Experiência e projetos com engenharia de IA aplicada: agentes em produção, avaliação e confiabilidade.',
    'projetos.vermais': 'Ver mais',
    'projetos.projetos': 'projetos',
    'projetos.monest.title': 'Prompt Engineer — Monest',
    'projetos.monest.periodo': '03/2026 – atual',
    'projetos.monest.desc': 'Desenvolvimento de soluções baseadas em Inteligência Artificial para o mercado, com foco na criação, manutenção e otimização de prompts para sistemas com LLMs. Atuação direta na avaliação da qualidade das respostas e melhoria contínua de fluxos conversacionais.',
    'projetos.atenaai.title': 'AtenaAI',
    'projetos.status': 'Em desenvolvimento',
    'projetos.atenaai.desc': 'Plataforma de assistente educacional com IA, utilizando modelos de linguagem (LLMs) para geração de respostas inteligentes e contextualizadas em interações com usuários. O sistema inclui controle de comportamento, avaliação da qualidade das respostas e arquitetura fullstack integrada com APIs de IA.',
    'projetos.atenaai.features': 'Geração de respostas com LLM\nControle de comportamento e contexto\nAvaliação da qualidade das respostas\nAjustes iterativos para melhoria de desempenho',
    'projetos.atenaai.stack': 'Python, FastAPI, APIs de IA',
    'certificacoes.titulo': 'Qualificações',
    'certificacoes.desc': 'Certificados e qualificações relevantes para minha carreira em tecnologia.',
    'contato.titulo': 'Entre em Contato',
    'contato.email': 'E-mail',
    'contato.telefone': 'Telefone',
    'contato.whatsapp': 'WhatsApp',
    'contato.github': 'GitHub',
    'contato.linkedin': 'LinkedIn',
    'footer.texto': '© 2026 <span id="footer-nome">Sávio Emmanuel</span>. Feito com 💙 e muito código. — <a href="index.html" class="text-emerald-600 hover:underline">Portfólio</a>',
    'contato.desc': 'Fique à vontade para me chamar por e-mail, telefone ou redes sociais!',
    'contato.cta': 'Vamos conversar sobre agentes de IA, evals ou oportunidades?',
    seo: {
      title: 'Sávio Emmanuel | Engenharia de IA Aplicada: avaliação e confiabilidade de agentes',
      description: 'Engenharia de IA aplicada na Monest. Construo e avalio agentes de IA em produção com tool calling, evals e observabilidade.',
      ogTitle: 'Sávio Emmanuel | Engenharia de IA Aplicada: avaliação e confiabilidade de agentes',
      ogDescription: 'Engenharia de IA aplicada na Monest. Construo e avalio agentes de IA em produção com tool calling, evals e observabilidade.',
      twitterTitle: 'Sávio Emmanuel | Engenharia de IA Aplicada: avaliação e confiabilidade de agentes',
      twitterDescription: 'Engenharia de IA aplicada na Monest. Construo e avalio agentes de IA em produção com tool calling, evals e observabilidade.',
      ogLocale: 'pt_BR'
    }
  },
  en: {
    // Certificações (nomes)
    'cert.nome.bacharelado_ciencia_computacao': 'Bachelor in Computer Science',
    'cert.nome.intro_ciencia_dados': 'Introduction to Data Science',
    'cert.nome.analise_dados_powerbi': 'DATA ANALYSIS WITH POWER BI',
    'cert.nome.primeiro_sistema_web': 'Building My First Web System',
    'cert.nome.primeira_solucao_lowcode': 'Developing Your First Low-Code Solution',
    'cert.nome.microcontroladores_robotica': 'MICROCONTROLLERS APPLIED TO MOBILE ROBOTICS',
    'cert.nome.drones_autonomos': 'AUTONOMOUS AERIAL DRONES: PROGRAMMING AND EMBEDDED SYSTEMS',
    'cert.nome.seguranca_cibernetica_ia': 'CYBERSECURITY IN THE AGE OF ARTIFICIAL INTELLIGENCE',
    'cert.nome.fundamentos_lowcode': 'Fundamental Concepts for a Low-Code Software Developer',
    'cert.nome.intro_desenvolvimento_lowcode': 'Introduction to a Low-Code Development Process',
    'cert.nome.produtividade_ia': 'Productivity in the Age of Generative AI',
    'cert.nome.escrita_ia': 'Writing Supported by AI',
    'cert.nome.profissional_ia': 'The AI-Supported Professional',
    'cert.nome.efset_b2': 'Official EF SET Certificate 51/100 (B2 Independent)',
    'cert.nome.ingles_tecnico': 'EXTENSION COURSE: TECHNICAL ENGLISH',
    'cert.nome.excel_basico': 'MICROSOFT EXCEL - BASIC',
    'cert.nome.lgpd': 'General Data Protection Law (LGPD)',
    'cert.nome.softskills_ti': 'Non-Technical Skills Needed for an IT Professional',
    'cert.nome.suporte_basico_vida': 'Basic Life Support (First Aid)',
    'cert.nome.auxiliar_administrativo': 'ADMINISTRATIVE ASSISTANT',
    'dev.skill.ia': 'Artificial Intelligence',
    'cert.btn.vercertificado': '📄 View Certificate',
    'cert.btn.vermais': 'View more',
    'cert.btn.vermenos': 'View less',
    'cert.categoria.tecnologia': 'Technology & Computing',
    'cert.categoria.ia': 'Artificial Intelligence',
    'cert.categoria.idiomas': 'Languages',
    'cert.categoria.ferramentas': 'Tools & Compliance',
    'cert.categoria.softskills': 'Soft Skills',
    'cert.categoria.outros': 'Others',
    'contato.falecomigo': 'CONTACT ME',
    'hero.stack': 'Python • FastAPI • APIs • Artificial Intelligence',
    'dev.name.label': 'name',
    'dev.name': 'Sávio Emmanuel',
    'dev.role.label': 'role',
    'dev.role': 'Full Stack Jr',
    'dev.location.label': 'location',
    'dev.location': 'Rio de Janeiro, Brazil',
    'dev.education.label': 'education',
    'dev.education': 'Computational Sciences',
    'dev.skills.label': 'skills',
    'dev.skill.python': 'Python',
    'dev.skill.fastapi': 'FastAPI',
    'dev.skill.javascript': 'JavaScript',
    'dev.skill.sql': 'SQL',
    'dev.skill.tailwind': 'Tailwind',
    'dev.skill.git': 'Git',
    'dev.interests.label': 'interests',
    'dev.interest.ia': 'AI',
    'dev.interest.automacao': 'Automation',
    'dev.interest.dados': 'Data',
    'dev.hireable.label': 'hireable',
    'dev.hireable': 'yes',
    'education': 'Computational Sciences',
    'interests.ia': 'AI',
    'interests.automacao': 'Automation',
    'interests.dados': 'Data',
    'menu.sobre': 'About',
    'menu.skills': 'Skills',
    'menu.projetos': 'Projects',
    'menu.certificacoes': 'Certifications',
    'menu.contato': 'Contact',
    'hero.hello': 'HELLO',
    'hero.name': 'I\'m ',
    'hero.profession': 'Applied AI Engineering | AI agents in production',
    'hero.downloadcv': 'DOWNLOAD CV',
    'btn.curriculo': 'SEE RESUME',
    'hero.sobre': 'At Monest, I build and evaluate AI agents in production: tool calling, evals and observability. I also created AtenaAI, an educational platform where AI teaches instead of replacing.',
    'hero.disponivel': 'Prompt Engineer at Monest',
    'hero.verprojetos': 'VIEW PROJECTS',
    'projetos.monest.nivel.junior': 'Junior (03/2026 – 12/2026)',
    'projetos.monest.nivel.pleno': 'Mid-level (since 12/2026)',
    'projetos.monest.pleno.desc': 'Promoted to mid-level (Pleno) in December 2026.',
    'projetos.label.problema': 'Problem:',
    'projetos.label.abordagem': 'Approach:',
    'projetos.label.resultado': 'Result:',
    'projetos.monest.problema': 'At Monest, the conversational agents operate at a scale of millions of interactions, where a critical tool failure or an error that happens silently can repeat without showing up in volume-based metrics. Keeping these agents reliable in production requires reliable tool calling, evaluation (evals) and observability.',
    'projetos.monest.abordagem': 'Per-conversation alerts instead of volume-based alerts. Root-cause fix of a critical tool. Through on-call and observability work, identification of the post-service alert pattern and, once the preventive guard was validated, rollout to all agents. Migration of flows to chained tools, with a migration skill, CI validation and team training. A New Relic alert for a queue error that used to fail silently, an MCP server for an internal evaluation lab, and an automated daily report.',
    'projetos.monest.resultado': '74% of previously invisible failures became detectable, with 74% less alert noise. Failure rate of a critical tool: from 4.75% to about 1% (about 16 thousand calls per month). Through on-call and observability work, I identified the post-service alert pattern and, once the preventive guard was validated, rolled it out to all agents: those alerts dropped from 28% to 4% of the total. 58 flows migrated, about a third of them by me, with 15 people contributing. I turned a queue error that used to fail silently into an alert in New Relic: it surfaced 356 failures in 30 days that were previously invisible.',
    'projetos.atenaai.periodo': '12/2025 – present',
    'projetos.atenaai.problema': 'How to use generative AI in academic settings without compromising real learning.',
    'projetos.atenaai.abordagem': 'Educational AI platform with the purpose of "teaching, not replacing": AI mentoring personalized by the student profile, token-by-token streaming (SSE), real-time classroom chat (WebSocket) with @atenaai, memory through automatic summaries of long conversations, and AI-generated pedagogical reports. Prompt-injection protection, JWT with token versioning, CSRF and rate limiting. Next.js, React and TypeScript; Python, FastAPI and PostgreSQL, with Docker.',
    'projetos.atenaai.resultado': 'In beta, under development. AtenaAI was the project that brought me into the AI field.',
    'projetos.explorer.title': 'Teresópolis Explorer',
    'projetos.explorer.periodo': '12/2026',
    'projetos.explorer.problema': 'There was no navigable 3D way to represent the tourist and notable places of Teresópolis.',
    'projetos.explorer.abordagem': 'Interactive 3D map in Three.js, with Google Photorealistic 3D Tiles via Cesium ion, Copernicus GLO-30 terrain refined with IBGE contour lines, buildings and roads from OpenStreetMap, and a custom UTM transformation to align everything.',
    'projetos.explorer.resultado': 'Horizontal difference of 1 to 4 m compared with the reference scene. Each data item shows its source, and estimates are labeled as estimates. Works on mobile. In development.',
    'projetos.explorer.link': 'View demo',
    'projetos.projectmatch.title': 'ProjectMatch',
    'projetos.projectmatch.periodo': '06/2026',
    'projetos.projectmatch.problema': 'Project creators and developers do not always find each other to get ideas off the ground.',
    'projetos.projectmatch.abordagem': 'Web and mobile app built with Expo and React Native, with Google sign-in via Firebase and a role choice (builder or creator). Firestore rules control access by role and ownership for users, projects and matches.',
    'projetos.projectmatch.resultado': 'Sign-in, role-based onboarding and project creation work with Firebase. The project feed and matches still use sample data. In development.',
    'projetos.projectmatch.link': 'View on GitHub',
    'projetos.ticketprime.title': 'TicketPrime',
    'projetos.ticketprime.periodo': '2026',
    'projetos.ticketprime.problema': 'A group-built ticketing platform for niche events such as musicals, cinema, other events and trips, using ASP.NET Core, PostgreSQL and JWT.',
    'projetos.ticketprime.abordagem': 'Group project. I worked mainly on the frontend: the event hero and carousel, the "My tickets" section, post-login redirect by account type, and the category pages. I also made adjustments to the API, the database and the deployment.',
    'projetos.ticketprime.resultado': 'Platform deployed, with the frontend on Vercel and the API on Railway.',
    'projetos.ticketprime.link': 'View demo',
    'projetos.ticketprime.github': 'View on GitHub',
    'skills.ai.datasets': 'Evaluation datasets',
    'skills.ai.monitor': 'Agent monitoring',
    'skills.ai.toolcalling': 'Tool calling',
    'sobre.titulo': 'About Me',
    'btn.conheca': 'GET TO KNOW',
    'sobre.desc': 'Applied AI engineering, focused on AI agents in production. At Monest, I build and evaluate conversational agents used in millions of interactions, working with tool calling, datasets and evals, and observability with Langfuse and New Relic.',
    'sobre.desc2': 'I am also the creator of AtenaAI, an educational AI platform built to teach, not replace, and the project that brought me into the field. I am in the 6th semester of Computer Science at UNIFESO, focused on applied AI and software engineering.',
    'skills.titulo': 'Tech Stack',
    'skills.iadados': 'AI & Automation',
    'skills.ai.title': 'Evaluation & Observability',
    'skills.backend.title': 'Back-End',
    'skills.fullstack.title': 'Fullstack',
    'skills.llmapis': 'LLM API integration',
    'skills.engprompt': 'Prompt Engineering',
    'skills.ai.eval': 'Agent evaluation (evals)',
    'skills.frontend': 'Complementary Front-End',
    'projetos.titulo': 'Experiences & Projects',
    'projetos.desc': 'Experience and projects in applied AI engineering: production agents, evaluation and reliability.',
    'projetos.vermais': 'View more',
    'projetos.projetos': 'projects',
    'projetos.monest.title': 'Prompt Engineer — Monest',
    'projetos.monest.periodo': '03/2026 – present',
    'projetos.monest.desc': 'Development of AI-powered solutions for the market, focused on creating, maintaining, and optimizing prompts for LLM systems. Responsible for evaluating response quality, identifying inconsistencies, and continuously improving conversational flows.',
    'projetos.atenaai.title': 'AtenaAI',
    'projetos.status': 'Under development',
    'projetos.atenaai.desc': 'Educational assistant platform powered by AI, using language models (LLMs) to generate intelligent and contextual responses in user interactions. The system includes behavior control, response quality evaluation, and a fullstack architecture integrated with AI APIs.',
    'projetos.atenaai.features': 'LLM-based response generation\nBehavior and context control\nAI response quality evaluation\nIterative adjustments for performance improvement',
    'projetos.atenaai.stack': 'Python, FastAPI, AI APIs',
    'certificacoes.titulo': 'Qualifications',
    'certificacoes.desc': 'Certificates and qualifications relevant to my technology career.',
    'contato.titulo': 'Contact Me',
    'contato.email': 'E-mail',
    'contato.telefone': 'Phone',
    'contato.whatsapp': 'WhatsApp',
    'contato.github': 'GitHub',
    'contato.linkedin': 'LinkedIn',
    'footer.texto': '© 2026 <span id="footer-nome">Sávio Emmanuel</span>. Made with 💙 and lots of code. — <a href="index.html" class="text-emerald-600 hover:underline">Portfolio</a>',
    'contato.desc': 'Feel free to contact me by email, phone, or social networks!',
    'contato.cta': 'Let\'s talk about AI agents, evals or opportunities?',
    seo: {
      title: 'Sávio Emmanuel | Applied AI Engineering: agent evaluation and reliability',
      description: 'Applied AI engineering at Monest. I build and evaluate production AI agents with tool calling, evals and observability.',
      ogTitle: 'Sávio Emmanuel | Applied AI Engineering: agent evaluation and reliability',
      ogDescription: 'Applied AI engineering at Monest. I build and evaluate production AI agents with tool calling, evals and observability.',
      twitterTitle: 'Sávio Emmanuel | Applied AI Engineering: agent evaluation and reliability',
      twitterDescription: 'Applied AI engineering at Monest. I build and evaluate production AI agents with tool calling, evals and observability.',
      ogLocale: 'en_US'
    }
  }
};

let currentLang = 'pt';

function updateSeoMetadata(lang) {
  const seo = (translations[lang] && translations[lang].seo) || translations.pt.seo;
  if (!seo) {
    return;
  }

  applyLocalizedSeo({
    pageKey: getPageKey(),
    lang,
    seo
  });
}

function translatePage(lang) {
  currentLang = lang;
  window.currentLang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      // Permite HTML no texto traduzido (ex: footer)
      if (key === 'footer.texto') {
        el.innerHTML = translations[lang][key];
      } else {
        el.textContent = translations[lang][key];
      }
    }
  });
  document.documentElement.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  updateSeoMetadata(lang);
}

window.translatePage = translatePage;

// Expor translations globalmente para uso em outros scripts
window.translations = translations;

// Preferência de idioma escolhida pelo visitante (persiste entre recarregamentos)
const LANG_STORAGE_KEY = 'site-lang';

function readStoredLang() {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    return v === 'en' || v === 'pt' ? v : null;
  } catch (e) {
    return null;
  }
}

function storeLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (e) {
    // armazenamento indisponível: a URL continua definindo o idioma
  }
}

function isPortfolioRoot() {
  const path = window.location.pathname.toLowerCase();
  return path === '/' || path === '/index.html';
}

// Idioma do navegador: português se o primeiro idioma preferido começa com "pt"
function detectBrowserLang() {
  const prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || navigator.userLanguage || ''];
  const first = String(prefs[0] || '').toLowerCase();
  return first.startsWith('pt') ? 'pt' : 'en';
}

// Robôs de busca e pré-visualizações de link não são redirecionados pela detecção
function isCrawler() {
  return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|preview/i.test(navigator.userAgent || '');
}

function isEnglishPath() {
  const path = window.location.pathname.toLowerCase();
  return path === '/en' || path.startsWith('/en/');
}

// Link do currículo conforme o idioma: PT -> Curriculo.pdf, EN -> Resume_Savio_Emmanuel.pdf
function updateCvLinks(lang) {
  const file = lang === 'en' ? 'Resume_Savio_Emmanuel.pdf' : 'Curriculo.pdf';
  document.querySelectorAll('a[data-cv-link]').forEach(a => {
    a.setAttribute('href', '/assets/' + file);
    a.setAttribute('download', file);
  });
}

function setupLanguageSwitch() {
  document.querySelectorAll('[data-lang-choice]').forEach(a => {
    const choice = a.getAttribute('data-lang-choice');
    const active = choice === currentLang;
    a.setAttribute('aria-current', active ? 'true' : 'false');
    a.classList.toggle('text-red-600', active);
    a.classList.toggle('underline', active);
    a.addEventListener('click', () => storeLang(choice));
  });
}

// Função para aplicar tradução e mostrar página
function initTranslation() {
  const pathLang = getLanguageFromPath('pt');
  const stored = readStoredLang();
  const routes = PAGE_ROUTES[getPageKey()] || PAGE_ROUTES.portfolio;

  if (isEnglishPath()) {
    // Uma URL em inglês (/en/...) é sempre inglês e passa a ser a preferência
    storeLang('en');
  } else if (stored === 'en') {
    // Visitante escolheu inglês antes: volta para a versão em inglês
    window.location.replace(routes.en + window.location.search + window.location.hash);
    return;
  } else if (stored === 'pt') {
    // Escolha salva em português: fica em português, mesmo com navegador em outro idioma
  } else if (isPortfolioRoot() && !isCrawler() && detectBrowserLang() === 'en') {
    // Primeira visita, sem escolha salva, navegador que não é português: versão em inglês.
    // Não grava preferência aqui: /en/ grava "en" ao carregar. Só na raiz do portfólio,
    // então /en/ nunca redireciona de volta e não há loop.
    window.location.replace(routes.en + window.location.search + window.location.hash);
    return;
  } else {
    // Primeira visita com navegador em português (ou robô de busca): português
    storeLang('pt');
  }

  translatePage(pathLang);
  updateCvLinks(pathLang);
  setupLanguageSwitch();
  // Mostra a página após tradução ser aplicada
  document.documentElement.style.visibility = 'visible';
  document.documentElement.style.opacity = '1';
}

// Executa imediatamente se DOM já está pronto, caso contrário aguarda
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTranslation);
} else {
  // DOM já está pronto, aplica tradução imediatamente
  initTranslation();
}
