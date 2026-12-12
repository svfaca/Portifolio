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
const ANIMATIONS = ['greet', 'smile', 'fire', 'coding'];
// Clipes de enquadramento largo (laptop/cotovelos saem do quadro 695x1100):
// ficam numa camada mais larga que a foto, com máscara própria.
const WIDE_CLIPS = new Set(['fire', 'coding']);
const WIDE = { padL: 215, padR: 200 };
const WIDE_FADE_MS = 280;
const FIRST_REAL_MS = 4000;
const REAL_MS = 5000;
const AFTER_CLICK_REAL_MS = 1400;
const IDLE_AFTER_CLIP_MS = 6000;
const FADE_MS = 140;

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
    this.pos = { x: 0, y: 0 };
    this.target = { x: RANGE.xRest, y: 0 };
    this.nextLook = 0;
    this.nextBlink = performance.now() + rand(1800, 4000);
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
      if (!this.blink && now > this.nextBlink) {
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

  async showCharacter() {
    const token = Symbol('cycle');
    this.cycleToken = token;
    await this.setActive(true);
    if (this.cycleToken !== token) return;
    const name = ANIMATIONS[this.animIndex % ANIMATIONS.length];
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

  preloadClips() {
    if (!this.clipsAllowed() || this.preloaded) return;
    this.preloaded = true;
    // só os clipes leves de início; fogo e código carregam sob demanda (prefetch do próximo)
    ANIMATIONS.filter((n) => !WIDE_CLIPS.has(n)).forEach((n) => this.getVideo(n));
  }

  restEyes() {
    return new Promise((resolve) => {
      this.restRequested = true;
      this.blink = null;
      window.setTimeout(() => {
        this.pos.x = 0; this.pos.y = 0;
        if (this.ready) this.draw();
        resolve();
      }, 220);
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

  waitFirstFrame(v) {
    return new Promise((resolve) => {
      if (typeof v.requestVideoFrameCallback === 'function') {
        const check = (_now, meta) => {
          if (meta.mediaTime <= 0.25) resolve();
          else v.requestVideoFrameCallback(check);
        };
        v.requestVideoFrameCallback(check);
      } else {
        const onT = () => { if (v.currentTime > 0) { v.removeEventListener('timeupdate', onT); resolve(); } };
        v.addEventListener('timeupdate', onT);
      }
      window.setTimeout(resolve, 2000);
    });
  }

  async playClip(name) {
    if (!this.clipsAllowed() || !this.active || !this.isShown()) return false;
    const v = this.getVideo(name);
    // prefetch do próximo clipe do ciclo (carregamento sob demanda)
    this.getVideo(ANIMATIONS[this.animIndex % ANIMATIONS.length]);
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
    if (this.clipToken !== token) return false;
    // O quadro 0 do vídeo é o mesmo quadro da imagem parada: aparece por cima (fade curto),
    // só depois a imagem e os olhos são escondidos.
    v.classList.add('is-playing');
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
