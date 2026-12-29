# 🚀 Portfólio de Sávio Emmanuel

![Views](https://visitor-badge.laobi.icu/badge?page_id=svfaca.Portifolio&left_text=Views)

Portfólio profissional moderno e responsivo desenvolvido com HTML, CSS, JavaScript e Tailwind CSS.

## 📋 Estrutura do Projeto

```
Portifolio/
├── src/
│   ├── components/       # Componentes HTML reutilizáveis
│   ├── styles/          # Arquivos CSS modulares
│   │   └── main.css    # Estilos globais
│   ├── js/              # Arquivo JavaScript
│   │   ├── main.js         # Ponto de entrada
│   │   ├── theme-toggle.js # Alternância de tema (dark/light)
│   │   ├── navigation.js   # Gerenciador de navegação
│   │   ├── menu-mobile.js  # Menu mobile responsivo
│   │   ├── certifications.js # Certificações dinâmicas
│   │   └── config-manager.js # Gerenciador de config
│   └── config/
│       ├── config.js         # Configurações centralizadas
│       └── certifications.js # Dados de certificações
├── assets/
│   ├── images/          # Imagens do portfólio
│   │   └── profile/     # Foto de perfil
│   │   └── atenaai/     # Imagens do projeto AtenaAI
│   │   └── certificacoes/ # Imagens de certificações
│   │   └── logos/       # Logos diversas
│   └── icons/           # Ícones SVG
├── index.html           # Página principal
├── AtenaAI.html         # Página do projeto AtenaAI
├── package.json         # Configuração do projeto
└── README.md            # Este arquivo
```

## 🎯 Recursos

- ✨ Design moderno e responsivo
- 🌙 Modo escuro/claro
- 📱 Mobile-first
- ⚡ Performance otimizada
- ♿ Acessível (A11y)
- 🎨 Tailwind CSS
- 📦 Modular e escalável

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Estilos**: Tailwind CSS (com modo dark)
- **Traduções**: i18n customizado (PT/EN)
- **Fontes**: Space Grotesk, JetBrains Mono
- **Ícones**: SVG inline

## 🚀 Como Usar

### Desenvolvimento Local

```bash
# Clone ou navegue até o diretório
cd Portifolio


# Inicie um servidor local
npm start
# ou
python -m http.server 8000


# Abra no navegador
http://localhost:8000
```

### Com Vite (bundling)

Instale dependências e rode o servidor de desenvolvimento com Vite:

```bash
npm install
npm run dev
```

Para gerar o build otimizado:

```bash
npm run build
npm run preview    # opcional: pré-visualizar o build
```


### Personalização

Edite os arquivos em `src/config/` para atualizar:
- Informações pessoais
- Skills e porcentagens
- Redes sociais
- Cores do tema

## 🌍 Internacionalização (i18n)

O portfólio suporta português e inglês com tradução automática baseado no idioma do navegador.

- **Arquivo de traduções**: `src/js/translate.js`
- **Idiomas suportados**: Português (PT) e Inglês (EN)
- **Implementação**: Atributo `data-i18n` nos elementos HTML

## 📝 Seções

1. **Navegação** - Menu fixo com scroll suave
2. **Hero** - Apresentação principal
3. **Sobre** - Breve descrição
4. **Skills** - Competências com barras de progresso
5. **Projetos** - Portfólio de trabalhos (Monest, AtenaAI, Teresópolis Explorer)
6. **Certificações** - Qualificações
7. **Contato** - Informações de contato
8. **Footer** - Rodapé com créditos

## AI Connect chat

The portfolio has a popup chat that answers questions about Sávio's published experience, projects, skills, education and contact links. Inference runs on the visitor's own AI account through TensorPass AI Connect (AI Wallet, or OpenRouter sign-in). The site does not hold a paid LLM API key and does not pay for tokens.

The chat reads tools from a read-only MCP server at `/api/mcp`. The tools return published profile facts. The Monest role is returned as Prompt Engineer. Contact results are the public email, website, LinkedIn and GitHub links.

AI Connect's guards stay on: salted envelopes, the question guard and the answer guard. The system prompt tells the model to use tool results only, answer in the visitor's language, and refuse off-topic questions.

A TensorPass site key is optional. Paste a public `tpk_` key into `src/config/ai-connect.js` if you want free answers, Sign in with TensorPass, Explore and the Claude/ChatGPT connector. The chat still works without a key. Do not put a provider API key in this repository.

### Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The same process serves the pages and `/api/mcp`. AI Wallet works on `localhost`. A visitor without the wallet can sign in with OpenRouter.

```bash
npm test
npm run typecheck
npm run build
```

### Check the MCP server and run the pentest

Download the official skill scripts, start the local server, then:

```bash
# Design review and sample calls
node mcp-check.mjs --url http://localhost:5173/api/mcp --calls tests/mcp-calls.json

# Guards and MCP checks with no model
node pentest.mjs --unit --policy src/config/chat-policy.js
node pentest.mjs --mcp http://localhost:5173/api/mcp --policy src/config/chat-policy.js

# Whole chat against a real model you control
PENTEST_BASE_URL=https://api.openai.com/v1 PENTEST_API_KEY=... PENTEST_MODEL=gpt-4.1-mini \
  node pentest.mjs --model --mcp http://localhost:5173/api/mcp --policy src/config/chat-policy.js
```

The skill files live in [tensorpass/aiconnect](https://github.com/tensorpass/aiconnect/tree/main/integrations/claude-code/skills). `npx skills add tensorpass/aiconnect` installs them. The model run uses your own key; the site itself never needs one.

## 📦 Scripts npm

- `npm start` — static files only, port 8000 (no MCP route)
- `npm run dev` — pages and `/api/mcp` on port 5173
- `npm run build` — Vite production build
- `npm test` — MCP tool and endpoint tests

## ⚠️ Observações

- O arquivo `assets/curriculo.pdf` não está presente no repositório. Adicione seu currículo para habilitar o botão de download.

## 🎨 Personalização de Cores

As cores são configuráveis via CSS variables em `src/styles/main.css`:

```css
:root {
  --color-primary: #10b981;
  --color-secondary: #059669;
  --color-accent: #14b8a6;
}
```

## 📱 Responsividade

O projeto é totalmente responsivo com breakpoints:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## ♿ Acessibilidade

- Semântica HTML5
- ARIA labels
- Contraste de cores adequado
- Suporte a redução de movimento
- Navegação por teclado

## 📄 Licença

MIT License - veja LICENSE para detalhes

## 👨‍💻 Autor

**Sávio Emmanuel**
- GitHub: [@svfaca](https://github.com/svfaca)
- LinkedIn: [savio-emmanuel](https://linkedin.com/in/savio-emmanuel)
- Email: savioemmanuelsc@gmail.com

---

Feito com 💜 e muito código.
