// Arquivo principal de inicialização
import { initMobileMenu } from './menu-mobile.js';
import { ThemeManager } from './theme-toggle.js';
import { NavigationManager } from './navigation.js';
import { ConfigManager } from './config-manager.js';
import { CertificationsManager } from './certifications.js';
import { HeroScrollHeaderManager } from './hero-scroll-header.js';


class Portfolio {
  constructor() {
    this.heroParticlesInstance = null;
    this.themeObserver = null;
    this.isParticlesDarkTheme = null;
    this.heroImageWrapper = null;
    this.heroRevealTimer = null;

    this.themeManager = new ThemeManager();
    this.navigationManager = new NavigationManager();
    this.configManager = new ConfigManager();
    this.certificationsManager = new CertificationsManager();
    this.heroScrollHeaderManager = new HeroScrollHeaderManager();
    
initMobileMenu();

    this.init();
  }

  init() {
    this.configManager.applyConfig();
    this.initHeroParticles();
    this.initScrollReveal();
    this.initProfileToggle();
    this.initMobileProjectsLoadMore();
    
    // Aguarda a tradução ser aplicada antes de iniciar animações do hero
    this.waitForHeroElementsAndInit();
  }

  waitForHeroElementsAndInit() {
    const heroTitle = document.querySelector('[data-i18n="hero.name"]');
    
    if (heroTitle && heroTitle.textContent.trim()) {
      // Elementos já estão traduzidos, inicializa logo
      this.initHeroPhotoReveal();
      this.startHeroTypingWhenPageIsVisible();
      this.initProjectCards();
    } else {
      // Aguarda a tradução ser aplicada (com timeout reduzido)
      const checkInterval = setInterval(() => {
        const heroTitle = document.querySelector('[data-i18n="hero.name"]');
        if (heroTitle && heroTitle.textContent.trim()) {
          clearInterval(checkInterval);
          this.initHeroPhotoReveal();
          this.startHeroTypingWhenPageIsVisible();
          this.initProjectCards();
        }
      }, 20);
      
      // Timeout de segurança (máx 1s)
      setTimeout(() => clearInterval(checkInterval), 1000);
    }
  }

  startHeroTypingWhenPageIsVisible() {
    const startTyping = () => {
      if (document.visibilityState !== 'visible') {
        const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible') {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.requestAnimationFrame(() => this.initHeroTyping());
          }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return;
      }

      window.requestAnimationFrame(() => this.initHeroTyping());
    };

    if (document.readyState === 'complete') {
      startTyping();
      return;
    }

    window.addEventListener('load', startTyping, { once: true });
  }

  initScrollReveal() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = Array.from(document.querySelectorAll(
      '#sobre, #projetos, #skills, #certificacoes, #contato, #sobre .glass-card, #projetos [data-project-card], #skills .glass-card, #contato .glass-card, footer'
    ));

    if (!revealTargets.length) {
      return;
    }

    if (prefersReducedMotion) {
      revealTargets.forEach((element) => {
        element.classList.add('reveal-on-scroll', 'is-visible');
      });
      return;
    }

    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-on-scroll');
      element.style.setProperty('--reveal-delay', `${(index % 6) * 65}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -8% 0px'
      }
    );

    revealTargets.forEach((element) => {
      observer.observe(element);
    });
  }

  initHeroPhotoReveal() {
    // Encontra TODAS as wrappers de imagem (mobile + desktop)
    const heroImageWrappers = document.querySelectorAll('.hero-image-wrapper');
    this.heroSection = document.getElementById('hero');
    this.heroHeaders = document.querySelectorAll('.hero-header-pending');

    if (!heroImageWrappers.length) {
      return;
    }

    // Armazena para uso em revealHeroPhoto()
    this.heroImageWrappers = heroImageWrappers;
    
    // Adiciona classe inicial a todas
    heroImageWrappers.forEach(wrapper => {
      wrapper.classList.add('hero-photo-pending');
      wrapper.classList.remove('hero-photo-visible');
    });

    if (this.heroSection) {
      this.heroSection.classList.add('hero-mobile-reveal-pending');
      this.heroSection.classList.remove('hero-mobile-reveal-ready');
    }

    if (this.heroHeaders.length) {
      this.heroHeaders.forEach((header) => {
        header.classList.remove('hero-header-visible');
      });
    }

    // Encontra o container dos botões (logo + hamburguer) no mobile
    // Já tem mobile-buttons-pending no HTML, só armazena a referência
    this.mobileButtonsContainer = document.getElementById('mobile-nav-buttons');
  }

  revealHeroContent() {
    if (this.heroSection) {
      this.heroSection.classList.remove('hero-mobile-reveal-pending');
      this.heroSection.classList.add('hero-mobile-reveal-ready');
    }

    if (this.heroHeaders && this.heroHeaders.length) {
      this.heroHeaders.forEach((header) => {
        header.classList.remove('hero-header-pending');
        header.classList.add('hero-header-visible');
      });
    }

    if (this.mobileButtonsContainer) {
      this.mobileButtonsContainer.classList.remove('mobile-buttons-pending');
      this.mobileButtonsContainer.classList.add('mobile-buttons-visible');
    }
  }

  revealHeroPhoto(delayMs = 1000) {
    const revealAfterDelay = (timeoutMs) => {
      if (this.heroRevealTimer) {
        clearTimeout(this.heroRevealTimer);
        this.heroRevealTimer = null;
      }

      this.heroRevealTimer = window.setTimeout(() => {
        this.heroImageWrappers.forEach((wrapper) => {
          wrapper.classList.remove('hero-photo-pending');
          wrapper.classList.add('hero-photo-visible');
        });
      }, timeoutMs);
    };

    if (!this.heroImageWrappers || !this.heroImageWrappers.length) {
      return;
    }

    revealAfterDelay(delayMs);
  }

  initHeroTyping() {
    const heroTitle = document.querySelector('[data-i18n="hero.name"]');

    if (!heroTitle) {
      this.revealHeroContent();
      this.revealHeroPhoto();
      return;
    }

    const isEnglish = (document.documentElement.lang || '').toLowerCase().startsWith('en');
    const prefix = isEnglish ? "Hello, I'm " : 'Olá, eu sou ';
    const name = 'Sávio Emmanuel';
    const phrase = `${prefix}${name}`;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Ensure heroTitle has a stable structure: prefix text node + a span for the typed name
    heroTitle.textContent = prefix;
    let nameSpan = heroTitle.querySelector('.highlight-name');
    if (!nameSpan) {
      nameSpan = document.createElement('span');
      nameSpan.className = 'highlight-name';
      heroTitle.appendChild(nameSpan);
    }

    const renderTypedName = (typedCount) => {
      // Update only the name span's textContent to avoid reparsing HTML
      nameSpan.textContent = name.slice(0, typedCount);
    };

    if (prefersReducedMotion) {
      heroTitle.innerHTML = `${prefix}<span class="highlight-name">${name}</span>`;
      this.revealHeroContent();
      this.revealHeroPhoto(0);
      return;
    }

    let currentChar = 0;
    const targetNameLength = name.length;

    // If reduced motion requested, show full text immediately
    if (prefersReducedMotion) {
      nameSpan.textContent = name;
      this.revealHeroPhoto();
      return;
    }

    // Use requestAnimationFrame to drive typing at ~95ms per character
    const msPerChar = 95;
    let lastTimestamp = null;

    const step = (timestamp) => {
      if (lastTimestamp === null) lastTimestamp = timestamp;
      const elapsed = timestamp - lastTimestamp;

      if (elapsed >= msPerChar) {
        // Advance one character and reset timer
        currentChar += 1;
        renderTypedName(currentChar);
        lastTimestamp = timestamp;
      }

      if (currentChar < targetNameLength) {
        window.requestAnimationFrame(step);
      } else {
        // Typing complete, reveal content first and photo after a short delay
        this.revealHeroContent();
        this.revealHeroPhoto(1000);
      }
    };

    // Start the rAF typing loop
    window.requestAnimationFrame(step);
  }

  getHeroParticlesOptions(isDarkTheme) {
    const particleColor = isDarkTheme ? '#ffffff' : '#ef4444';

    return {
      fpsLimit: 60,
      particles: {
        number: {
          value: 72,
          density: {
            enable: true,
            area: 900
          }
        },
        color: {
          value: particleColor
        },
        links: {
          enable: false
        },
        move: {
          enable: true,
          speed: 1.2,
          direction: 'none',
          random: true,
          straight: false,
          outModes: {
            default: 'out'
          }
        },
        opacity: {
          value: 0.5
        },
        size: {
          value: {
            min: 1.2,
            max: 3
          }
        }
      },
      interactivity: {
        events: {
          onHover: {
            enable: true,
            mode: 'repulse'
          },
          onClick: {
            enable: true,
            mode: 'push'
          },
          resize: true
        },
        modes: {
          repulse: {
            distance: 110,
            duration: 0.35
          },
          push: {
            quantity: 3
          }
        }
      },
      detectRetina: true,
      responsive: [
        {
          maxWidth: 768,
          options: {
            particles: {
              number: {
                value: 42
              },
              links: {
                distance: 110
              },
              move: {
                speed: 1.5
              }
            }
          }
        }
      ]
    };
  }

  loadHeroParticlesByTheme() {
    // Se a biblioteca ainda não estiver carregada, não tenta inicializar
    if (typeof window.tsParticles === 'undefined') {
      return;
    }

    const isDarkTheme = document.documentElement.classList.contains('dark');

    if (this.heroParticlesInstance && this.isParticlesDarkTheme === isDarkTheme) {
      return;
    }

    this.isParticlesDarkTheme = isDarkTheme;

    if (this.heroParticlesInstance) {
      this.heroParticlesInstance.destroy();
      this.heroParticlesInstance = null;
    }

    window.tsParticles
      .load('tsparticles', this.getHeroParticlesOptions(isDarkTheme))
      .then((container) => {
        this.heroParticlesInstance = container;
      })
      .catch(() => {
        this.heroParticlesInstance = null;
      });
  }

  initHeroParticles() {
    const heroParticlesContainer = document.getElementById('tsparticles');

    // Evita erros em paginas sem HERO ou sem a lib carregada.
    if (!heroParticlesContainer) {
      return;
    }

    // Tenta carregar agora se a lib já estiver disponível
    if (typeof window.tsParticles !== 'undefined') {
      this.loadHeroParticlesByTheme();
    }

    // Garante que o observer de tema exista mesmo que a lib ainda não tenha carregado.
    if (!this.themeObserver) {
      this.themeObserver = new MutationObserver((mutations) => {
        const hasClassMutation = mutations.some((mutation) => mutation.attributeName === 'class');

        if (hasClassMutation) {
          // Só tenta recarregar quando a lib estiver disponível
          if (typeof window.tsParticles !== 'undefined') {
            this.loadHeroParticlesByTheme();
          }
        }
      });

      this.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  initProjectCards() {
    const cards = Array.from(document.querySelectorAll('[data-project-card]'));

    const collapseAllCards = () => {
      // Cards fechados por padrão em todas as telas; os detalhes abrem pelo botão.
      const collapseOnLoad = true;
      cards.forEach((card) => {
        const toggleButton = card.querySelector('[data-project-toggle]');

        card.classList.toggle('is-collapsed', collapseOnLoad);

        if (toggleButton) {
          toggleButton.setAttribute('aria-expanded', String(!collapseOnLoad));
          toggleButton.setAttribute('aria-label', collapseOnLoad ? 'Abrir detalhes' : 'Fechar detalhes');
        }
      });
    };

    cards.forEach((card) => {
      const toggleButton = card.querySelector('[data-project-toggle]');
      const body = card.querySelector('.project-card-body');

      if (!toggleButton || !body) {
        return;
      }

      const setExpandedState = (isExpanded) => {
        card.classList.toggle('is-collapsed', !isExpanded);
        toggleButton.setAttribute('aria-expanded', String(isExpanded));
        toggleButton.setAttribute('aria-label', isExpanded ? 'Fechar detalhes' : 'Abrir detalhes');
      };

      toggleButton.addEventListener('click', () => {
        const isExpanded = !card.classList.contains('is-collapsed');
        const willExpand = !isExpanded;

        cards.forEach((otherCard) => {
          if (otherCard !== card) {
            otherCard.classList.add('is-collapsed');

            const otherButton = otherCard.querySelector('[data-project-toggle]');
            if (otherButton) {
              otherButton.setAttribute('aria-expanded', 'false');
              otherButton.setAttribute('aria-label', 'Abrir detalhes');
            }
          }
        });

        setExpandedState(willExpand);
      });

      setExpandedState(false);
    });

    collapseAllCards();

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        collapseAllCards();
      }
    });
  }
initProfileToggle() {
  const profiles = document.querySelectorAll('.profile-toggle');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imageCanvasCache = new Map();

  const toggleProfile = (profile) => {
    if (profile.classList.contains('animating')) return;

    profile.classList.add('animating');

    // troca no meio da animação
    setTimeout(() => {
      profile.classList.toggle('active');
    }, 350);

    // limpa estado
    setTimeout(() => {
      profile.classList.remove('animating');
    }, 800);
  };

  const getActiveProfileImage = (profile) => {
    return profile.classList.contains('active')
      ? profile.querySelector('.profile-image.animated')
      : profile.querySelector('.profile-image.base');
  };

  const isOpaqueProfileClick = (profile, event) => {
    const image = getActiveProfileImage(profile);

    if (!image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) {
      return true;
    }

    const rect = image.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return true;
    }

    const relativeX = event.clientX - rect.left;
    const relativeY = event.clientY - rect.top;

    if (relativeX < 0 || relativeY < 0 || relativeX >= rect.width || relativeY >= rect.height) {
      return false;
    }

    const canvasKey = image.currentSrc || image.src;
    let canvas = imageCanvasCache.get(canvasKey);

    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      imageCanvasCache.set(canvasKey, canvas);
    }

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      return true;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const pixelX = Math.min(canvas.width - 1, Math.max(0, Math.floor(relativeX * (canvas.width / rect.width))));
    const pixelY = Math.min(canvas.height - 1, Math.max(0, Math.floor(relativeY * (canvas.height / rect.height))));
    const pixelData = context.getImageData(pixelX, pixelY, 1, 1).data;

    return pixelData[3] > 0;
  };

  profiles.forEach(profile => {
    // Com o personagem interativo (e sem reduced-motion), o ciclo real -> personagem
    // é controlado por src/js/hero-character.js; aqui só expomos a troca e o clique.
    const cycleManaged = !prefersReducedMotion && !!profile.querySelector('.hero-character');
    profile.__toggleProfile = () => toggleProfile(profile);

    // Click manual
    profile.addEventListener('click', (event) => {
      if (!isOpaqueProfileClick(profile, event)) {
        return;
      }

      if (cycleManaged) {
        profile.dispatchEvent(new CustomEvent('profile-cycle-click'));
        return;
      }

      toggleProfile(profile);
    });

    if (prefersReducedMotion || cycleManaged) {
      return;
    }

    // Comportamento automático ao carregar
    // Aguarda 4 segundos, alterna para animada, aguarda 4 segundos, volta.
    // Se o personagem interativo estiver ocupado (aceno/sorriso/hover), espera terminar.
    const autoToggle = (profile) => {
      if (profile.classList.contains('character-busy')) {
        setTimeout(() => autoToggle(profile), 1200);
        return;
      }
      toggleProfile(profile);
    };

    setTimeout(() => {
      autoToggle(profile);

      setTimeout(() => {
        autoToggle(profile);

        setInterval(() => {
          autoToggle(profile);
        }, 15000);
      }, 4000);
    }, 4000);
  });

  const preloadSources = [
    '/assets/images/profile/pic.avif',
    '/assets/images/profile/interactive/idle.webp'
  ];

  preloadSources.forEach((src) => {
    const preload = new Image();
    preload.decoding = 'async';
    preload.src = src;

    if (typeof preload.decode === 'function') {
      preload.decode().catch(() => {});
    }
  });

  const heroImages = Array.from(document.querySelectorAll('.hero-image-wrapper .profile-image'));
  const predecode = () => {
    heroImages.forEach((image) => {
      if (typeof image.decode === 'function') {
        image.decode().catch(() => {});
      }
    });
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(predecode, { timeout: 1200 });
  } else {
    window.setTimeout(predecode, 300);
  }
}

initMobileProjectsLoadMore() {
  const btn = document.getElementById('projects-more-btn');
  const extras = Array.from(document.querySelectorAll('#projects-grid [data-extra-project]'));
  if (!btn || !extras.length) {
    return;
  }

  const label = btn.querySelector('[data-projects-more-label]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let expanded = false;

  const text = (key, fallback) => {
    const lang = window.currentLang === 'en' ? 'en' : 'pt';
    return (window.translations && window.translations[lang] && window.translations[lang][key]) || fallback;
  };

  const updateButton = () => {
    const key = expanded ? 'projetos.mostrarMenos' : 'projetos.carregarMais';
    if (label) {
      label.setAttribute('data-i18n', key);
      label.textContent = text(key, expanded ? 'Mostrar menos' : 'Carregar mais');
    }
    btn.setAttribute('aria-expanded', String(expanded));
    btn.classList.toggle('is-expanded', expanded);
  };

  const reveal = (card, delay) => {
    card.classList.remove('project-extra-leaving');
    card.classList.add('flex');
    if (reduceMotion) return;
    card.classList.add('project-extra-entering');
    card.style.setProperty('--extra-delay', `${delay}ms`);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => card.classList.remove('project-extra-entering'));
    });
  };

  const hide = (card) => {
    if (reduceMotion) {
      card.classList.remove('flex');
      return;
    }
    card.classList.add('project-extra-leaving');
    window.setTimeout(() => {
      if (!expanded) {
        card.classList.remove('flex', 'project-extra-leaving');
      }
    }, 280);
  };

  btn.addEventListener('click', () => {
    expanded = !expanded;
    if (expanded) {
      extras.forEach((card, i) => reveal(card, i * 110));
    } else {
      extras.forEach((card) => hide(card));
      const grid = document.getElementById('projects-grid');
      if (grid) {
        const top = grid.getBoundingClientRect().top + window.scrollY - 90;
        if (window.scrollY > top) window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
    updateButton();
  });

  updateButton();
}
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  window.portfolio = new Portfolio();
});

export default Portfolio;
