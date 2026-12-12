// Personagem interativo do hero: olhos que seguem o cursor/toque, piscadas
// naturais e clipes curtos (sorriso no hover, aceno ao aparecer).
const BASE = '/assets/images/profile/interactive/';
const FRAME_W = 720;
const FRAME_H = 1140;
const REGION = { x: 268, y: 190, w: 214, h: 78 };
const EYES = [
  { cx: 52, cy: 37.5, sx: 21, sy: 20.5 },
  { cx: 158, cy: 40, sx: 21, sy: 21 }
];
// Deslocamento da íris (px no quadro original). 0,0 = olhar original do quadro.
const RANGE = { xMin: -6, xMax: 8, yMin: -2.6, yMax: 2.6, xRest: 1.5 };
const BLINK_FRAMES = [0, 1, 2, 3, 4];
const BLINK_MS = [38, 38, 50, 42, 48];
const SCALE = 2;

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

    let userClick = 0;
    this.toggle.addEventListener('click', () => { userClick = performance.now(); }, true);
    new MutationObserver(() => {
      const active = this.toggle.classList.contains('active');
      if (active && !this.wasActive && this.toggle.getClientRects().length) {
        const byUser = performance.now() - userClick < 1500;
        const greeted = sessionStorage.getItem('hero-greeted') === '1';
        if (byUser || !greeted) {
          sessionStorage.setItem('hero-greeted', '1');
          window.setTimeout(() => this.playGreet(), 650);
        }
      }
      if (!active && this.wasActive) this.stopClip();
      this.wasActive = active;
      this.update();
    }).observe(this.toggle, { attributes: true, attributeFilter: ['class'] });
    this.wasActive = this.toggle.classList.contains('active');

    // Sorriso no hover só com mouse (toque continua sendo o toggle de foto)
    this.toggle.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.hovering = true;
      this.smileIn();
    });
    this.toggle.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.hovering = false;
      this.smileOut();
    });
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
    this.toggle.classList.toggle('character-busy', !!this.clip || (this.hovering && this.active));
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
    if (!this.clip) {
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

  // ---------- clipes ----------
  getVideo(name) {
    if (this.videos[name]) return this.videos[name];
    const v = document.createElement('video');
    v.className = 'hero-clip';
    v.muted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.src = `${BASE}${name}.webm`;
    this.layer.appendChild(v);
    this.videos[name] = v;
    return v;
  }

  clipsAllowed() { return !reduceMotion && canWebmAlpha && this.ready; }

  preloadClips() {
    if (!this.clipsAllowed() || this.preloaded) return;
    this.preloaded = true;
    ['greet', 'smile-in', 'smile-out'].forEach((n) => this.getVideo(n));
  }

  restEyes() {
    return new Promise((resolve) => {
      this.restRequested = true;
      window.setTimeout(resolve, 220);
    });
  }

  async playClip(name, { startAt = 0, hold = false, noRest = false } = {}) {
    if (!this.clipsAllowed() || !this.active) return false;
    const v = this.getVideo(name);
    const token = Symbol(name);
    this.clipToken = token;
    if (!this.clip && !noRest) await this.restEyes();
    if (this.clipToken !== token || !this.active) return false;
    this.clip = name;
    this.update();
    try { v.currentTime = startAt; } catch (_) { /* ignore */ }
    try { await v.play(); } catch (_) { this.finishClip(token); return false; }
    const show = () => {
      if (this.clipToken !== token) return;
      Object.values(this.videos).forEach((o) => { if (o !== v) { o.classList.remove('is-playing'); o.pause(); } });
      v.classList.add('is-playing');
      this.toggle.classList.add('clip-playing');
    };
    if (typeof v.requestVideoFrameCallback === 'function') v.requestVideoFrameCallback(show);
    else window.setTimeout(show, 30);
    await new Promise((resolve) => {
      const done = () => { v.removeEventListener('ended', done); resolve(); };
      v.addEventListener('ended', done);
      this.cancelWait = done;
    });
    if (this.clipToken !== token) return false;
    if (!hold) this.finishClip(token);
    return true;
  }

  finishClip(token) {
    if (token && this.clipToken !== token) return;
    this.toggle.classList.remove('clip-playing');
    Object.values(this.videos).forEach((o) => o.classList.remove('is-playing'));
    this.clip = null;
    this.restRequested = false;
    this.pos.x = 0; this.pos.y = 0;
    this.nextLook = 0;
    this.draw();
    this.update();
  }

  stopClip() {
    this.clipToken = null;
    Object.values(this.videos).forEach((o) => { o.pause(); o.classList.remove('is-playing'); });
    if (this.cancelWait) this.cancelWait();
    this.toggle.classList.remove('clip-playing');
    this.clip = null;
    this.restRequested = false;
    this.smiling = false;
    this.update();
  }

  playGreet() {
    if (this.clip || !this.active) return;
    this.playClip('greet');
  }

  async smileIn() {
    if (!this.active || this.clip) return;
    this.smiling = true;
    await this.playClip('smile-in', { hold: true });
    if (!this.hovering && this.smiling) this.smileOut();
  }

  smileOut() {
    if (!this.smiling) return;
    const vin = this.videos['smile-in'];
    if (this.clip !== 'smile-in' || !vin) return;
    this.smiling = false;
    vin.pause();
    const remaining = vin.ended || !vin.duration ? 0 : Math.max(0, vin.duration - vin.currentTime);
    this.clip = null;
    this.playClip('smile-out', { startAt: remaining, noRest: true });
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
      idle(() => { if (toggle.getClientRects().length) c.preloadClips(); }, { timeout: 3000 });
    }).catch(() => {});
    window.__heroCharacters = (window.__heroCharacters || []).concat(c);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHeroCharacters);
else initHeroCharacters();
