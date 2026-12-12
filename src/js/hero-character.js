// Personagem interativo do hero: olhos que seguem o cursor/toque, piscadas
// naturais e clipes curtos (sorriso no hover, aceno ao aparecer).
const BASE = '/assets/images/profile/interactive/';
const FRAME_W = 695;
const FRAME_H = 1100;
const REGION = { x: 256, y: 195, w: 214, h: 78 };
const EYES = [
  { cx: 52, cy: 37.5, sx: 21, sy: 20.5 },
  { cx: 158, cy: 40, sx: 21, sy: 21 }
];
// Deslocamento da íris (px no quadro original). 0,0 = olhar original do quadro.
const RANGE = { xMin: -6, xMax: 8, yMin: -2.6, yMax: 2.6, xRest: 1.5 };
const BLINK_FRAMES = [0, 1, 2, 3, 4];
const BLINK_MS = [38, 38, 50, 42, 48];
const SCALE = 2;
// Ciclo: real -> personagem com a próxima animação -> só olhos/piscadas -> real ...
// Ciclo: aceno (novo, enquadramento largo) -> sorriso -> fogo -> código -> logos (assistentes de IA) -> repete
// Ordem do ciclo: sempre começa na foto real; a 1ª animação é o aceno, a 2ª os assistentes de IA
// (logos); depois sorteia entre TODOS os cinco clipes (aceno, logos, sorriso, fogo e código),
// sem repetir a mesma animação duas vezes seguidas (as cinco passam antes de repetir qualquer uma).
const OPENING = ['greet', 'logos'];
const RANDOM_POOL = ['greet', 'logos', 'smile', 'fire', 'coding'];
const ANIMATIONS = [...OPENING, ...RANDOM_POOL];
// Clipes de enquadramento largo (laptop/cotovelos saem do quadro 695x1100):
// ficam numa camada mais larga que a foto, sem máscara.
const WIDE_CLIPS = new Set(['greet', 'fire', 'coding', 'logos']);
const WIDE = { padL: 215, padR: 200 };
const WIDE_FADE_MS = 200;
const FIRST_REAL_MS = 4000;
const REAL_MS = 5000;
const AFTER_CLICK_REAL_MS = 1400;
const IDLE_AFTER_CLIP_MS = 6000;
const FADE_MS = 140;

// Logos reais dos assistentes de IA, sobrepostos em código durante o clipe "logos" (v3).
// Posições no quadro largo 1110x1100 (centro de cada logo), escolhidas para ficarem em volta
// da cabeça e dos ombros, nunca sobre o rosto, e dentro da área visível no celular.
const LOGOS = [
  { name: 'meta_ai', x: 262, y: 112, dark: false },
  { name: 'gemini', x: 380, y: 72, dark: false },
  { name: 'deepseek', x: 222, y: 232, dark: false },
  { name: 'copilot', x: 236, y: 478, dark: false },
  { name: 'grok', x: 766, y: 70, dark: true },
  { name: 'grok_bot', x: 884, y: 104, dark: false },
  { name: 'chatgpt', x: 902, y: 296, dark: true },
  { name: 'claude', x: 884, y: 484, dark: false }
];
const WIDE_W = FRAME_W + WIDE.padL + WIDE.padR;
const WIDE_H = FRAME_H;
// coreografia (segundos do currentTime do clipe)
const LOGO_IN_START = 2.25;   // mãos começam a abrir
const LOGO_IN_STEP = 0.17;    // intervalo entre um logo e o próximo
const LOGO_IN_DUR = 0.45;
const LOGO_TAP = 5.8;         // dedo toca o ar
const LOGO_TAP_INDEX = 2;     // posição do logo mais perto do dedo (onde ele toca)
// A cada exibição do clipe dos logos, o logo tocado pelo dedo é sorteado entre estes quatro.
const TAP_POOL = ['chatgpt', 'claude', 'grok_bot', 'deepseek'];
const LOGO_OUT_START = 6.55;  // braços voltam a cruzar por volta de 7,0-7,3 s
const LOGO_OUT_STEP = 0.05;
const LOGO_OUT_DUR = 0.42;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ua = navigator.userAgent;
const isSafari = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|CriOS\//.test(ua);
const testVideo = document.createElement('video');
const canWebmAlpha = !isSafari && testVideo.canPlayType('video/webm; codecs="vp9"') !== '';

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = BASE + src;
});

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

let pointer = null; // {x, y, t, touch}
window.addEventListener('pointermove', (e) => {
  pointer = { x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType !== 'mouse' };
}, { passive: true });
window.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  if (t) pointer = { x: t.clientX, y: t.clientY, t: performance.now(), touch: true };
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  const t = e.touches[0];
  if (t) pointer = { x: t.clientX, y: t.clientY, t: performance.now(), touch: true };
}, { passive: true });

class HeroCharacter {
  constructor(toggle, layer) {
    this.toggle = toggle;
    this.layer = layer;
    this.canvas = layer.querySelector('canvas.hero-eyes');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = REGION.w * SCALE;
    this.canvas.height = REGION.h * SCALE;
    Object.assign(this.canvas.style, {
      left: `${(REGION.x / FRAME_W) * 100}%`,
      top: `${(REGION.y / FRAME_H) * 100}%`,
      width: `${(REGION.w / FRAME_W) * 100}%`,
      height: `${(REGION.h / FRAME_H) * 100}%`
    });
    this.eyeLayer = document.createElement('canvas');
    this.irisLayer = document.createElement('canvas');
    [this.eyeLayer, this.irisLayer].forEach((c) => { c.width = REGION.w * SCALE; c.height = REGION.h * SCALE; });
    this.wide = document.createElement('div');
    this.wide.className = 'hero-clips-wide';
    this.wide.setAttribute('aria-hidden', 'true');
    Object.assign(this.wide.style, {
      left: `${(-WIDE.padL / FRAME_W) * 100}%`,
      width: `${((FRAME_W + WIDE.padL + WIDE.padR) / FRAME_W) * 100}%`
    });
    this.toggle.appendChild(this.wide);
    this.logoLayer = null;
    this.logoEls = [];
    this.logoRAF = 0;
    this.logosReady = null;
    this.pos = { x: 0, y: 0 };
    this.target = { x: RANGE.xRest, y: 0 };
    this.nextLook = performance.now() + rand(1500, 2500);
    this.nextBlink = performance.now() + rand(2200, 4000);
    this.blink = null;
    this.visible = false;
    this.running = false;
    this.clip = null;
    this.videos = {};
    this.hovering = false;
    this.ready = false;
  }

  async init() {
    const names = ['eye-sclera.png', 'eye-shadow.png', 'eye-iris-0.png', 'eye-iris-1.png', 'eye-catch-0.png', 'eye-catch-1.png', 'eye-blink.webp'];
    const [sclera, shadow, iris0, iris1, catch0, catch1, blink] = await Promise.all(names.map(loadImage));
    Object.assign(this, { sclera, shadow, iris: [iris0, iris1], catch: [catch0, catch1], blinkImg: blink });
    this.ready = true;
    this.layer.classList.add('is-ready');

    new IntersectionObserver((entries) => {
      this.visible = entries.some((e) => e.isIntersecting);
      this.update();
    }, { threshold: 0.15 }).observe(this.toggle);

    new MutationObserver(() => {
      const active = this.toggle.classList.contains('active');
      if (!active && this.wasActive) this.stopClip();
      this.wasActive = active;
      this.update();
    }).observe(this.toggle, { attributes: true, attributeFilter: ['class'] });
    this.wasActive = this.toggle.classList.contains('active');

    this.toggle.addEventListener('profile-cycle-click', () => this.onUserClick());
    this.animIndex = 0;
    this.randomSeq = [];
    this.randomBag = [];
    this.schedule(FIRST_REAL_MS, () => this.showCharacter());
    document.addEventListener('visibilitychange', () => this.update());
    this.draw();
    this.update();
  }

  get active() { return this.toggle.classList.contains('active'); }

  update() {
    const should = this.ready && this.visible && this.active && !document.hidden;
    if (should && !this.running) {
      this.running = true;
      this.last = performance.now();
      if (!this.clip) this.calmEyes(this.last);
      requestAnimationFrame((t) => this.tick(t));
    } else if (!should) {
      this.running = false;
    }
  }

  chooseTarget(now) {
    const rect = this.canvas.getBoundingClientRect();
    const recent = pointer && now - pointer.t < (pointer.touch ? 2600 : 6000);
    if (recent && rect.width > 0) {
      const ex = rect.left + rect.width / 2;
      const ey = rect.top + rect.height / 2;
      const dx = pointer.x - ex;
      const dy = pointer.y - ey;
      const nx = Math.tanh(dx / 380);
      const ny = Math.tanh(dy / 300);
      this.target.x = RANGE.xRest + nx * (nx > 0 ? RANGE.xMax - RANGE.xRest : RANGE.xRest - RANGE.xMin);
      this.target.y = ny * (ny > 0 ? RANGE.yMax : -RANGE.yMin);
      this.nextLook = now + rand(1500, 3000);
      return;
    }
    if (now > this.nextLook) {
      const center = Math.random() < 0.4;
      this.target.x = center ? RANGE.xRest : rand(RANGE.xMin * 0.7, RANGE.xMax * 0.7);
      this.target.y = center ? 0 : rand(RANGE.yMin * 0.6, RANGE.yMax * 0.6);
      this.nextLook = now + rand(1200, 3600);
    }
  }

  // Ao (re)aparecer: nada de piscada nem olhar sorteado nos primeiros instantes; os olhos
  // começam no olhar do quadro (0,0), exatamente como na imagem parada.
  calmEyes(now) {
    this.nextLook = Math.max(this.nextLook, now + rand(1100, 1900));
    this.nextBlink = Math.max(this.nextBlink, now + rand(1700, 2800));
  }

  resetEyes() {
    this.restRequested = false;
    this.blink = null;
    this.pos.x = 0; this.pos.y = 0;
    this.target.x = 0; this.target.y = 0;
    this.calmEyes(performance.now());
    if (this.ready) this.draw();
  }

  tick(now) {
    if (!this.running) return;
    const dt = Math.min(64, now - this.last);
    this.last = now;
    if (!this.clip || this.restRequested) {
      if (this.restRequested) {
        this.target.x = 0; this.target.y = 0;
      } else {
        this.chooseTarget(now);
      }
      const k = 1 - Math.exp(-dt / 70);
      this.pos.x += (this.target.x - this.pos.x) * k;
      this.pos.y += (this.target.y - this.pos.y) * k;
      if (!this.blink && !this.restRequested && !this.clip && now > this.nextBlink) {
        this.blink = { start: now, double: Math.random() < 0.15 };
      }
      this.draw(now);
    }
    requestAnimationFrame((t) => this.tick(t));
  }

  blinkIndex(now) {
    if (!this.blink) return -1;
    const seq = this.blink.double ? [...BLINK_FRAMES, -1, ...BLINK_FRAMES] : BLINK_FRAMES;
    const durs = this.blink.double ? [...BLINK_MS, 60, ...BLINK_MS] : BLINK_MS;
    let t = now - this.blink.start;
    for (let i = 0; i < seq.length; i += 1) {
      if (t < durs[i]) return seq[i];
      t -= durs[i];
    }
    this.blink = null;
    this.nextBlink = now + rand(2600, 6200);
    return -1;
  }

  draw(now = performance.now()) {
    const { ctx } = this;
    const W = REGION.w * SCALE;
    const H = REGION.h * SCALE;
    ctx.clearRect(0, 0, W, H);
    const bi = this.blinkIndex(now);
    if (bi >= 0) {
      ctx.drawImage(this.blinkImg, 0, bi * REGION.h, REGION.w, REGION.h, 0, 0, W, H);
      return;
    }
    const il = this.irisLayer.getContext('2d');
    il.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    il.globalCompositeOperation = 'source-over';
    il.clearRect(0, 0, REGION.w, REGION.h);
    EYES.forEach((e, i) => {
      const x = e.cx + this.pos.x - e.sx;
      const y = e.cy + this.pos.y - e.sy;
      il.drawImage(this.iris[i], x, y);
      il.drawImage(this.catch[i], x, y);
    });
    il.globalCompositeOperation = 'source-atop';
    il.drawImage(this.shadow, 0, 0);

    const el = this.eyeLayer.getContext('2d');
    el.setTransform(1, 0, 0, 1, 0, 0);
    el.globalCompositeOperation = 'source-over';
    el.clearRect(0, 0, W, H);
    el.drawImage(this.sclera, 0, 0, W, H);
    el.globalCompositeOperation = 'source-atop';
    el.drawImage(this.irisLayer, 0, 0);
    ctx.drawImage(this.eyeLayer, 0, 0);
  }

  // ---------- ciclo ----------
  isShown() { return this.toggle.getClientRects().length > 0; }

  schedule(ms, fn) {
    window.clearTimeout(this.cycleTimer);
    this.cycleTimer = window.setTimeout(() => {
      if (!this.isShown() || document.hidden) { this.schedule(1000, fn); return; }
      fn();
    }, ms);
  }

  setActive(on) {
    return new Promise((resolve) => {
      const attempt = () => {
        if (this.toggle.classList.contains('active') === on) { resolve(); return; }
        if (this.toggle.classList.contains('animating') || typeof this.toggle.__toggleProfile !== 'function') {
          window.setTimeout(attempt, 120);
          return;
        }
        this.toggle.__toggleProfile();
        window.setTimeout(resolve, 820); // troca acontece aos 350 ms; efeito termina aos 800 ms
      };
      attempt();
    });
  }

  // Nome da animação na posição i do ciclo (abertura fixa; depois sorteio sem repetição seguida).
  nameAt(i) {
    if (i < OPENING.length) return OPENING[i];
    const k = i - OPENING.length;
    while (this.randomSeq.length <= k) this.extendRandom();
    return this.randomSeq[k];
  }

  extendRandom() {
    // última animação que passou (na virada da abertura para o sorteio, é a última da abertura: logos)
    const last = this.randomSeq.length ? this.randomSeq[this.randomSeq.length - 1] : OPENING[OPENING.length - 1];
    if (!this.randomBag.length) {
      const bag = RANDOM_POOL.slice();
      for (let j = bag.length - 1; j > 0; j -= 1) {
        const r = Math.floor(Math.random() * (j + 1));
        [bag[j], bag[r]] = [bag[r], bag[j]];
      }
      // a primeira do novo sorteio nunca repete a última que passou
      if (bag[0] === last) [bag[0], bag[1]] = [bag[1], bag[0]];
      this.randomBag = bag;
    }
    this.randomSeq.push(this.randomBag.shift());
  }

  async showCharacter() {
    const token = Symbol('cycle');
    this.cycleToken = token;
    if (!this.active && !this.clip) this.resetEyes();
    await this.setActive(true);
    if (this.cycleToken !== token) return;
    const name = this.nameAt(this.animIndex);
    this.animIndex += 1;
    await this.playClip(name);
    if (this.cycleToken !== token) return;
    this.schedule(IDLE_AFTER_CLIP_MS, () => this.showReal(REAL_MS));
  }

  async showReal(nextMs) {
    const token = Symbol('cycle');
    this.cycleToken = token;
    this.stopClip();
    await this.setActive(false);
    if (this.cycleToken !== token) return;
    this.schedule(nextMs, () => this.showCharacter());
  }

  onUserClick() {
    window.clearTimeout(this.cycleTimer);
    if (this.toggle.classList.contains('active')) {
      this.showReal(AFTER_CLICK_REAL_MS);
    } else {
      this.showCharacter();
    }
  }

  // ---------- clipes ----------
  getVideo(name) {
    if (this.videos[name]) return this.videos[name];
    const v = document.createElement('video');
    v.className = 'hero-clip';
    if (name === 'greet') v.classList.add('hero-clip-greet');
    v.muted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.src = `${BASE}${name}.webm`;
    (WIDE_CLIPS.has(name) ? this.wide : this.layer).appendChild(v);
    this.videos[name] = v;
    return v;
  }

  clipsAllowed() { return !reduceMotion && canWebmAlpha && this.ready; }

  // ---------- logos ----------
  ensureLogos() {
    if (this.logosReady) return this.logosReady;
    this.logoLayer = document.createElement('div');
    this.logoLayer.className = 'hero-logos';
    this.logoLayer.setAttribute('aria-hidden', 'true');
    const loads = [];
    LOGOS.forEach((cfg, i) => {
      const el = document.createElement('span');
      el.className = 'hero-logo';
      el.style.left = `${(cfg.x / WIDE_W) * 100}%`;
      el.style.top = `${(cfg.y / WIDE_H) * 100}%`;
      const srcs = cfg.dark ? [`${cfg.name}.webp`, `${cfg.name}_white.webp`] : [`${cfg.name}.webp`];
      srcs.forEach((f, k) => {
        const img = document.createElement('img');
        img.className = k === 0 ? 'hero-logo-img' : 'hero-logo-img hero-logo-img-dark';
        if (k === 1) img.classList.add('is-dark-variant');
        if (cfg.dark && k === 0) img.classList.add('has-dark-variant');
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        loads.push(new Promise((resolve) => {
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
        }));
        img.src = `${BASE}logos/${f}`;
        el.appendChild(img);
      });
      el.dataset.i = String(i);
      this.logoLayer.appendChild(el);
      this.logoEls.push(el);
    });
    this.wide.appendChild(this.logoLayer);
    this.logosReady = Promise.all(loads);
    return this.logosReady;
  }

  // Sorteia o logo que o dedo toca e troca o conteúdo dos dois slots (posição + imagens seguem juntas,
  // inclusive a variante branca do modo escuro). Não repete o logo tocado na exibição anterior.
  shuffleTapLogo() {
    if (!this.logoEls.length) return;
    if (!this.logoAt) this.logoAt = LOGOS.map((l) => l.name);
    const opts = TAP_POOL.filter((n) => n !== this.lastTap);
    const pick = opts[Math.floor(Math.random() * opts.length)];
    this.lastTap = pick;
    const from = this.logoAt.indexOf(pick);
    const to = LOGO_TAP_INDEX;
    if (from !== to && from >= 0) {
      const a = this.logoEls[from]; const b = this.logoEls[to];
      const kidsA = [...a.childNodes]; const kidsB = [...b.childNodes];
      kidsA.forEach((n) => b.appendChild(n));
      kidsB.forEach((n) => a.appendChild(n));
      [this.logoAt[from], this.logoAt[to]] = [this.logoAt[to], this.logoAt[from]];
    }
    this.logoEls.forEach((el, i) => { el.dataset.logo = this.logoAt[i]; });
  }

  startLogos(v) {
    this.shuffleTapLogo();
    this.stopLogos();
    if (!this.logoLayer) return;
    this.logoLayer.classList.add('is-active');
    const loop = () => {
      if (this.clip !== 'logos') { this.stopLogos(); return; }
      this.drawLogos(v.currentTime);
      this.logoRAF = window.requestAnimationFrame(loop);
    };
    this.logoRAF = window.requestAnimationFrame(loop);
  }

  stopLogos() {
    if (this.logoRAF) window.cancelAnimationFrame(this.logoRAF);
    this.logoRAF = 0;
    if (this.logoLayer) this.logoLayer.classList.remove('is-active');
    this.logoEls.forEach((el) => { el.style.opacity = '0'; });
  }

  drawLogos(t) {
    const easeOutBack = (u) => { const c = 1.70158; const q = u - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
    const clamp01 = (u) => Math.max(0, Math.min(1, u));
    this.logoEls.forEach((el, i) => {
      const tIn = LOGO_IN_START + i * LOGO_IN_STEP;
      const tOut = LOGO_OUT_START + i * LOGO_OUT_STEP;
      let opacity = 0; let scale = 0.3; let dx = 0; let dy = 0;
      if (t >= tIn && t < tOut + LOGO_OUT_DUR) {
        const u = clamp01((t - tIn) / LOGO_IN_DUR);
        opacity = clamp01(u * 1.6);
        scale = 0.3 + 0.7 * easeOutBack(u);
        // flutuação/órbita suave depois de aparecer
        const ft = Math.max(0, t - tIn - LOGO_IN_DUR);
        const ph = i * 1.37;
        const amp = Math.min(1, ft / 0.6);
        dx = Math.sin(ft * 1.15 + ph) * 7 * amp;
        dy = Math.cos(ft * 0.9 + ph * 1.3) * 9 * amp + Math.sin(ft * 1.7 + ph) * 3 * amp;
        // toque do dedo: o logo mais perto dá um pulinho
        if (i === LOGO_TAP_INDEX) {
          const b = (t - LOGO_TAP) / 0.55;
          if (b > 0 && b < 1) {
            const k = Math.sin(b * Math.PI);
            dy -= 26 * k;
            scale *= 1 + 0.22 * k;
          }
        }
        // saída: encolhe e some antes dos braços cruzarem de novo
        if (t >= tOut) {
          const o = clamp01((t - tOut) / LOGO_OUT_DUR);
          const e = o * o;
          opacity *= 1 - e;
          scale *= 1 - 0.75 * e;
        }
      }
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate(-50%, -50%) translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) scale(${scale.toFixed(3)})`;
    });
  }

  preloadClips() {
    if (!this.clipsAllowed() || this.preloaded) return;
    this.preloaded = true;
    // só os clipes leves de início; fogo e código carregam sob demanda (prefetch do próximo)
    ANIMATIONS.filter((n) => !WIDE_CLIPS.has(n) || n === 'greet').forEach((n) => this.getVideo(n));
  }

  restEyes() {
    return new Promise((resolve) => {
      this.restRequested = true; // trava novas piscadas; a em andamento termina sozinha (sem corte seco)
      const t0 = performance.now();
      const settle = () => {
        const waited = performance.now() - t0;
        if ((waited >= 220 && !this.blink) || waited >= 520) {
          this.blink = null;
          this.pos.x = 0; this.pos.y = 0;
          if (this.ready) this.draw();
          resolve();
        } else {
          window.setTimeout(settle, 30);
        }
      };
      window.setTimeout(settle, 220);
    });
  }

  // Volta o vídeo (escondido) para o quadro 0 e espera o seek terminar,
  // para nunca exibir um quadro antigo (ex.: o último quadro da execução anterior).
  rewind(v) {
    return new Promise((resolve) => {
      if (v.currentTime === 0 && !v.seeking && v.readyState >= 2) { resolve(); return; }
      const done = () => { v.removeEventListener('seeked', done); resolve(); };
      v.addEventListener('seeked', done);
      try { v.currentTime = 0; } catch (_) { done(); }
      window.setTimeout(done, 1500);
    });
  }

  // Espera o vídeo (ainda invisível) apresentar alguns quadros: o decodificador já está
  // "quente" quando ele aparece, sem engasgo no começo (principalmente no celular).
  waitFirstFrame(v) {
    return new Promise((resolve) => {
      if (typeof v.requestVideoFrameCallback === 'function') {
        let n = 0;
        const check = (_now, meta) => {
          n += 1;
          if (n >= 4 || meta.mediaTime >= 0.12) resolve();
          else v.requestVideoFrameCallback(check);
        };
        v.requestVideoFrameCallback(check);
      } else {
        const onT = () => { if (v.currentTime > 0.1) { v.removeEventListener('timeupdate', onT); resolve(); } };
        v.addEventListener('timeupdate', onT);
      }
      window.setTimeout(resolve, 2000);
    });
  }

  async playClip(name) {
    if (!this.clipsAllowed() || !this.active || !this.isShown()) return false;
    const v = this.getVideo(name);
    // prefetch do próximo clipe do ciclo (carregamento sob demanda)
    const next = this.nameAt(this.animIndex);
    this.getVideo(next);
    if (name === 'logos' || next === 'logos') this.ensureLogos();
    if (v.readyState < 3) {
      // ainda carregando: espera um pouco; se não chegar, pula este clipe
      await new Promise((resolve) => {
        const ok = () => { v.removeEventListener('canplaythrough', ok); v.removeEventListener('canplay', ok); resolve(); };
        v.addEventListener('canplay', ok);
        v.addEventListener('canplaythrough', ok);
        window.setTimeout(ok, 4000);
      });
      if (v.readyState < 2 || !this.active) return false;
    }
    const token = Symbol(name);
    this.clipToken = token;
    this.clip = name;
    this.update();
    await Promise.all([this.restEyes(), this.rewind(v)]);
    if (this.clipToken !== token || !this.active) { this.finishClip(token); return false; }
    const first = this.waitFirstFrame(v);
    try { await v.play(); } catch (_) { this.finishClip(token); return false; }
    await first;
    if (this.clipToken !== token) { this.stopLogos(); return false; }
    // O quadro 0 do vídeo é o mesmo quadro da imagem parada: aparece por cima (fade curto),
    // só depois a imagem e os olhos são escondidos.
    v.classList.add('is-playing');
    if (name === 'logos') {
      await this.ensureLogos();
      if (this.clipToken !== token) return false;
      this.startLogos(v);
    }
    await new Promise((r) => window.setTimeout(r, (WIDE_CLIPS.has(name) ? WIDE_FADE_MS : FADE_MS) + 20));
    if (this.clipToken !== token) return false;
    this.toggle.classList.add('clip-playing');
    await new Promise((resolve) => {
      if (v.ended) { resolve(); return; }
      const done = () => { v.removeEventListener('ended', done); resolve(); };
      v.addEventListener('ended', done);
      this.cancelWait = done;
    });
    if (this.clipToken !== token) return false;
    this.finishClip(token);
    return true;
  }

  finishClip(token) {
    if (token && this.clipToken !== token) return;
    this.clipToken = null;
    this.clip = null;
    this.restRequested = false;
    this.pos.x = 0; this.pos.y = 0;
    this.nextLook = performance.now() + 900;
    this.nextBlink = Math.max(this.nextBlink, performance.now() + 1200);
    if (this.ready) this.draw();
    // imagem + olhos voltam por baixo; o vídeo (no último quadro = imagem parada) some em fade
    this.stopLogos();
    this.toggle.classList.remove('clip-playing');
    Object.values(this.videos).forEach((o) => {
      if (!o.classList.contains('is-playing')) return;
      o.classList.remove('is-playing');
      window.setTimeout(() => { o.pause(); this.rewind(o); }, WIDE_FADE_MS + 60);
    });
    this.update();
  }

  stopClip() {
    this.clipToken = null;
    this.stopLogos();
    if (this.cancelWait) this.cancelWait();
    Object.values(this.videos).forEach((o) => {
      o.pause();
      o.classList.remove('is-playing');
      window.setTimeout(() => this.rewind(o), WIDE_FADE_MS + 60);
    });
    this.toggle.classList.remove('clip-playing');
    this.clip = null;
    this.restRequested = false;
    this.update();
  }
}

function initHeroCharacters() {
  const layers = document.querySelectorAll('.hero-character');
  if (!layers.length) return;
  if (reduceMotion) return; // estático: só a imagem parada
  layers.forEach((layer) => {
    const toggle = layer.closest('.profile-toggle');
    if (!toggle) return;
    const c = new HeroCharacter(toggle, layer);
    c.init().then(() => {
      const idle = window.requestIdleCallback || ((fn) => window.setTimeout(fn, 1500));
      idle(() => { if (toggle.getClientRects().length) c.preloadClips(); }, { timeout: 2500 });
    }).catch(() => {});
    window.__heroCharacters = (window.__heroCharacters || []).concat(c);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHeroCharacters);
else initHeroCharacters();
