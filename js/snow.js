(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function isHolidaySeason() {
    if (window.NewYearSystem && typeof window.NewYearSystem.getState === 'function') {
      const state = window.NewYearSystem.getState();
      return state === 'countdown' || state === 'active';
    }
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    return (month === 11 && day >= 10) || (month === 0 && day <= 10);
  }

  if (!isHolidaySeason()) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'ny-snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const isMobile = window.matchMedia('(max-width: 600px)').matches;
  const FLAKE_COUNT = isMobile ? 36 : 82;
  const MAX_FLOOR_SNOW = isMobile ? 120 : 280;
  const MAX_PER_ELEMENT = isMobile ? 16 : 32;
  const BUCKET_SIZE = 4;
  const BRUSH_RADIUS = isMobile ? 28 : 24;

  const SURFACE_SELECTORS = [
    '.linktree-card',
    '.tabs',
    '.content-filter-btn',
    '.rich-link',
    '.discord-widget',
    '.music-player'
  ].join(', ');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let brushedFlakes = [];
  let floorSettled = [];
  let floorBuckets = new Uint8Array(0);
  let surfaces = [];
  let rafId = null;
  let lastTime = 0;
  let isPaused = false;

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false
  };

  const elementSnowMap = new WeakMap();
  const activeElementStates = new Set();

  const sprites = {
    dotWhite: null,
    dotIce: null,
    crystalWhite: null,
    crystalIce: null
  };

  function buildSprites() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);

    const makeDot = (rgb) => {
      const size = Math.ceil(8 * scale);
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${rgb}, 1)`);
      grad.addColorStop(0.65, `rgba(${rgb}, 0.85)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
      return off;
    };

    const makeCrystal = (rgb) => {
      const size = Math.ceil(18 * scale);
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      const half = size / 2;
      const r = half * 0.82;

      octx.translate(half, half);
      octx.strokeStyle = `rgba(${rgb}, 1)`;
      octx.lineWidth = Math.max(1, 1.15 * scale);
      octx.lineCap = 'round';

      const branchPos = r * 0.56;
      const branchLen = r * 0.34;

      for (let i = 0; i < 6; i++) {
        octx.rotate(Math.PI / 3);
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.lineTo(0, -r);
        octx.moveTo(0, -branchPos);
        octx.lineTo(-branchLen * 0.65, -branchPos - branchLen * 0.65);
        octx.moveTo(0, -branchPos);
        octx.lineTo(branchLen * 0.65, -branchPos - branchLen * 0.65);
        octx.stroke();
      }
      return off;
    };

    sprites.dotWhite = makeDot('255, 255, 255');
    sprites.dotIce = makeDot('215, 240, 255');
    sprites.crystalWhite = makeCrystal('255, 255, 255');
    sprites.crystalIce = makeCrystal('215, 240, 255');
  }

  function resize(force = false) {
    const nextWidth = document.documentElement.clientWidth || window.innerWidth;
    const nextHeight = Math.max(window.innerHeight, document.documentElement.clientHeight || 0);

    if (!force && isMobile && nextWidth === width && Math.abs(nextHeight - height) < 90) {
      return;
    }

    const prevWidth = width || nextWidth;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = nextWidth;
    height = nextHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bucketCount = Math.max(1, Math.ceil(width / BUCKET_SIZE) + 1);
    floorBuckets = new Uint8Array(bucketCount);

    if (prevWidth > 0 && floorSettled.length > 0) {
      const scaleX = width / prevWidth;
      for (let i = 0; i < floorSettled.length; i++) {
        floorSettled[i].x *= scaleX;
        const idx = Math.floor(floorSettled[i].x / BUCKET_SIZE);
        if (idx >= 0 && idx < floorBuckets.length) floorBuckets[idx]++;
      }
    }

    updateSurfaces();
  }

  function updateSurfaces() {
    const next = [];
    const elements = document.querySelectorAll(SURFACE_SELECTORS);

    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (el.offsetParent === null) continue;

      if (el.classList.contains('music-player')) {
        const wrap = el.closest('.music-popover-wrap');
        if (wrap && !wrap.classList.contains('open')) continue;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width < 30 || rect.height < 12) continue;
      if (rect.bottom < 0 || rect.top > height) continue;

      const style = window.getComputedStyle(el);
      const radiusPx = parseFloat(style.borderTopLeftRadius) || 0;
      const inset = Math.min(rect.width * 0.25, Math.max(10, radiusPx * 0.75));

      next.push({
        el,
        rectLeft: rect.left,
        rectWidth: rect.width,
        left: rect.left + inset,
        right: rect.right - inset,
        top: rect.top
      });
    }

    surfaces = next;
  }

  function spawnBrushedSnow(x, y, vx, vy, radius, isIce, options = {}) {
    if (brushedFlakes.length > 220) brushedFlakes.shift();
    const spreadX = options.spreadX ?? (Math.random() - 0.5) * 65;
    const spreadY = options.spreadY ?? (-12 - Math.random() * 28);
    brushedFlakes.push({
      x,
      y,
      vx: Math.max(-220, Math.min(220, vx * 0.35 + spreadX)),
      vy: Math.max(-160, Math.min(180, vy * 0.25 + spreadY)),
      gravity: options.gravity ?? 140,
      drag: options.drag ?? 0.25,
      swayAmp: options.swayAmp ?? 0,
      swayFreq: options.swayFreq ?? 3.5,
      swayPhase: Math.random() * Math.PI * 2,
      radius: Math.max(1.1, radius * 0.8),
      alpha: 0.94,
      sprite: isIce ? sprites.dotIce : sprites.dotWhite,
      life: options.life ?? (1.5 + Math.random() * 1.1)
    });
  }

  function removeElementDot(state, item) {
    if (item.removed) return;
    item.removed = true;
    item.dot.remove();
    if (item.bIdx < state.buckets.length && state.buckets[item.bIdx] > 0) {
      state.buckets[item.bIdx]--;
    }
    state.count = Math.max(0, state.count - 1);
    const idx = state.items.indexOf(item);
    if (idx !== -1) state.items.splice(idx, 1);
    if (state.count === 0) {
      activeElementStates.delete(state);
    }
  }

  // Волновое счищение снега при заезде карточки плеера влево
  function animateSweepSnowFromElement(el, durationMs = 300) {
    const state = elementSnowMap.get(el);
    if (!state || state.items.length === 0) return;

    const startTime = performance.now();
    const elWidth = el.offsetWidth || 260;

    function step(now) {
      if (state.items.length === 0) return;

      const elapsed = now - startTime;
      // Прогресс волны очистки от левого края (0) до правого (elWidth) с небольшим опережением
      const progress = Math.min(1, elapsed / (durationMs * 0.85));
      const sweepBoundaryX = progress * (elWidth + 12);
      const rect = el.getBoundingClientRect();

      for (let i = state.items.length - 1; i >= 0; i--) {
        const item = state.items[i];
        if (item.relX <= sweepBoundaryX || progress >= 1) {
          const screenX = rect.left + item.relX;
          const screenY = rect.top + item.offsetY;

          // Снежинка "подрезается" краем при движении влево:
          // лёгкий подброс вверх, небольшой отскок вправо и мягкое планирование вниз
          spawnBrushedSnow(
            screenX,
            screenY,
            35 + Math.random() * 55,
            -45 - Math.random() * 45,
            item.radius,
            item.isIce,
            {
              spreadX: (Math.random() - 0.3) * 30,
              spreadY: -10 - Math.random() * 18,
              gravity: 85,
              drag: 0.14,
              swayAmp: 14 + Math.random() * 14,
              swayFreq: 3.2 + Math.random() * 2.2,
              life: 2.2 + Math.random() * 1.3
            }
          );

          removeElementDot(state, item);
        }
      }

      if (state.items.length > 0 && elapsed < durationMs + 60) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  function settleOnElement(el, relX, radius, isIce) {
    let state = elementSnowMap.get(el);
    if (!state) {
      const style = window.getComputedStyle(el);
      if (style.position === 'static') {
        el.style.position = 'relative';
      }
      const layer = document.createElement('div');
      layer.className = 'ny-el-snow-layer';
      layer.setAttribute('aria-hidden', 'true');
      el.appendChild(layer);

      state = {
        el,
        layer,
        buckets: new Uint8Array(Math.ceil(el.offsetWidth / BUCKET_SIZE) + 2),
        items: [],
        count: 0
      };
      elementSnowMap.set(el, state);
    }

    if (state.count >= MAX_PER_ELEMENT) return;

    const bIdx = Math.floor(relX / BUCKET_SIZE);
    if (bIdx < 0 || bIdx >= state.buckets.length || state.buckets[bIdx] >= 2) return;

    const stack = state.buckets[bIdx];
    state.buckets[bIdx]++;
    state.count++;
    activeElementStates.add(state);

    const dot = document.createElement('span');
    dot.className = isIce ? 'ny-settled-dot is-ice' : 'ny-settled-dot';
    const size = Math.min(3.2, Math.max(1.8, radius * 1.4));
    const offsetY = -size * 0.55 - stack * 1.1;

    dot.style.width = `${size.toFixed(1)}px`;
    dot.style.height = `${size.toFixed(1)}px`;
    dot.style.left = `${relX.toFixed(1)}px`;
    dot.style.top = `${offsetY.toFixed(1)}px`;

    state.layer.appendChild(dot);

    const item = {
      dot,
      relX,
      offsetY,
      bIdx,
      radius: size * 0.5,
      isIce,
      removed: false
    };
    state.items.push(item);

    const lifeMs = 14000 + Math.random() * 10000;
    window.setTimeout(() => {
      if (item.removed) return;
      dot.classList.add('melting');
      window.setTimeout(() => removeElementDot(state, item), 1500);
    }, lifeMs);
  }

  function addFloorSettled(x, radius, alpha, isIce) {
    const bIdx = Math.floor(x / BUCKET_SIZE);
    if (bIdx < 0 || bIdx >= floorBuckets.length || floorBuckets[bIdx] >= 2) return;

    const stack = floorBuckets[bIdx];
    floorBuckets[bIdx]++;

    if (floorSettled.length >= MAX_FLOOR_SNOW) {
      const oldest = floorSettled.shift();
      const oldIdx = Math.floor(oldest.x / BUCKET_SIZE);
      if (oldIdx >= 0 && oldIdx < floorBuckets.length && floorBuckets[oldIdx] > 0) {
        floorBuckets[oldIdx]--;
      }
    }

    floorSettled.push({
      x,
      stackOffset: stack * 1.1,
      radius: Math.min(1.8, Math.max(0.9, radius * 0.85)),
      alpha: Math.min(0.95, alpha + 0.25),
      isIce,
      sprite: isIce ? sprites.dotIce : sprites.dotWhite,
      life: 16 + Math.random() * 16
    });
  }

  function brushSnowAt(px, py, vx, vy) {
    const rSq = BRUSH_RADIUS * BRUSH_RADIUS;

    activeElementStates.forEach((state) => {
      if (!state.el.offsetParent) return;
      const rect = state.el.getBoundingClientRect();
      if (py < rect.top - BRUSH_RADIUS - 10 || py > rect.top + BRUSH_RADIUS + 10) return;

      for (let i = state.items.length - 1; i >= 0; i--) {
        const item = state.items[i];
        const screenX = rect.left + item.relX;
        const screenY = rect.top + item.offsetY;
        const dx = screenX - px;
        const dy = screenY - py;

        if (dx * dx + dy * dy <= rSq) {
          spawnBrushedSnow(screenX, screenY, vx, vy, item.radius, item.isIce);
          removeElementDot(state, item);
        }
      }
    });

    const viewBottom = window.innerHeight;
    if (py >= viewBottom - BRUSH_RADIUS - 12) {
      for (let i = floorSettled.length - 1; i >= 0; i--) {
        const s = floorSettled[i];
        const screenY = viewBottom - 1 - s.stackOffset;
        const dx = s.x - px;
        const dy = screenY - py;

        if (dx * dx + dy * dy <= rSq) {
          spawnBrushedSnow(s.x, screenY, vx, vy, s.radius, s.isIce);
          const bIdx = Math.floor(s.x / BUCKET_SIZE);
          if (bIdx >= 0 && bIdx < floorBuckets.length && floorBuckets[bIdx] > 0) {
            floorBuckets[bIdx]--;
          }
          floorSettled.splice(i, 1);
        }
      }
    }
  }

  function resetFlake(f, randomY = false) {
    const isCrystal = Math.random() < 0.16;
    const isIce = Math.random() < 0.3;
    const radius = isCrystal
      ? 2.8 + Math.random() * 2.5
      : 1.1 + Math.random() * 1.9;

    f.x = Math.random() * width;
    f.y = randomY ? Math.random() * height : -12 - Math.random() * 35;
    f.prevY = f.y;
    f.windX = 0;
    f.windY = 0;
    f.radius = radius;
    f.speedY = isCrystal
      ? 20 + Math.random() * 20
      : 24 + radius * 11 + Math.random() * 16;
    f.driftAmp = isMobile ? 6 + Math.random() * 10 : 10 + Math.random() * 18;
    f.driftFreq = 0.45 + Math.random() * 0.7;
    f.phase = Math.random() * Math.PI * 2;
    f.angle = Math.random() * Math.PI * 2;
    f.spin = (Math.random() - 0.5) * 0.8;
    f.alpha = isCrystal
      ? 0.32 + Math.random() * 0.32
      : 0.28 + Math.random() * 0.48;
    f.isCrystal = isCrystal;
    f.isIce = isIce;
    f.canSettle = !isCrystal && Math.random() < 0.65;
    f.sprite = isCrystal
      ? (isIce ? sprites.crystalIce : sprites.crystalWhite)
      : (isIce ? sprites.dotIce : sprites.dotWhite);
    return f;
  }

  function initFlakes() {
    flakes = new Array(FLAKE_COUNT);
    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes[i] = resetFlake({}, true);
    }
  }

  function render(timestamp) {
    if (isPaused) return;
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    const viewBottom = window.innerHeight;
    for (let i = floorSettled.length - 1; i >= 0; i--) {
      const s = floorSettled[i];
      s.life -= dt;
      if (s.life <= 0) {
        const bIdx = Math.floor(s.x / BUCKET_SIZE);
        if (bIdx >= 0 && bIdx < floorBuckets.length && floorBuckets[bIdx] > 0) {
          floorBuckets[bIdx]--;
        }
        floorSettled.splice(i, 1);
        continue;
      }

      const fade = s.life < 3 ? s.life / 3 : 1;
      const d = s.radius * 2.4;
      const drawY = viewBottom - 1 - s.stackOffset - s.radius * 0.4;
      ctx.globalAlpha = s.alpha * fade;
      ctx.drawImage(s.sprite, s.x - d * 0.5, drawY - d * 0.5, d, d);
    }

    for (let i = brushedFlakes.length - 1; i >= 0; i--) {
      const b = brushedFlakes[i];
      b.life -= dt;
      if (b.life <= 0 || b.y > viewBottom + 10) {
        brushedFlakes.splice(i, 1);
        continue;
      }

      b.vy += b.gravity * dt;
      b.vx *= Math.pow(b.drag, dt);
      b.swayPhase += b.swayFreq * dt;
      b.x += (b.vx + Math.sin(b.swayPhase) * b.swayAmp) * dt;
      b.y += b.vy * dt;

      const fade = Math.min(1, b.life / 0.7);
      const d = b.radius * 2.4;
      ctx.globalAlpha = b.alpha * fade;
      ctx.drawImage(b.sprite, b.x - d * 0.5, b.y - d * 0.5, d, d);
    }

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.prevY = f.y;
      f.y += (f.speedY + f.windY) * dt;
      f.x += f.windX * dt;
      f.phase += f.driftFreq * dt;

      f.windX *= Math.pow(0.15, dt);
      f.windY *= Math.pow(0.15, dt);

      const drawX = f.x + Math.sin(f.phase) * f.driftAmp;

      if (pointer.active) {
        const dx = drawX - pointer.x;
        const dy = f.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        const pushR = BRUSH_RADIUS * 1.4;
        if (distSq < pushR * pushR && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / pushR) * 160;
          f.windX += (dx / dist) * force * dt * 8 + pointer.vx * 0.04;
          f.windY += (dy / dist) * force * dt * 5;
        }
      }

      let landed = false;

      if (f.canSettle && drawX >= 0 && drawX <= width) {
        for (let j = 0; j < surfaces.length; j++) {
          const surf = surfaces[j];
          if (
            drawX >= surf.left &&
            drawX <= surf.right &&
            f.prevY <= surf.top + 1.5 &&
            f.y >= surf.top - 1
          ) {
            if (Math.random() < 0.45) {
              settleOnElement(surf.el, drawX - surf.rectLeft, f.radius, f.isIce);
              resetFlake(f, false);
              landed = true;
            }
            break;
          }
        }

        if (!landed && f.y >= viewBottom - 1.5) {
          addFloorSettled(drawX, f.radius, f.alpha, f.isIce);
          resetFlake(f, false);
          landed = true;
        }
      }

      if (landed) continue;

      if (f.y > height + 20) {
        resetFlake(f, false);
        continue;
      }

      ctx.globalAlpha = f.alpha;

      if (f.isCrystal) {
        f.angle += f.spin * dt;
        const size = f.radius * 2.3;
        ctx.save();
        ctx.translate(drawX, f.y);
        ctx.rotate(f.angle);
        ctx.drawImage(f.sprite, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      } else {
        const size = f.radius * 2.4;
        ctx.drawImage(f.sprite, drawX - size * 0.5, f.y - size * 0.5, size, size);
      }
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(render);
  }

  function start() {
    if (rafId !== null) return;
    isPaused = false;
    lastTime = 0;
    updateSurfaces();
    rafId = window.requestAnimationFrame(render);
  }

  function stop() {
    isPaused = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  let lastPointerTime = 0;
  function handlePointerMove(x, y) {
    const now = performance.now();
    const dt = Math.max(0.008, (now - lastPointerTime) / 1000);
    if (pointer.active) {
      pointer.vx = (x - pointer.x) / dt;
      pointer.vy = (y - pointer.y) / dt;
    } else {
      pointer.vx = 0;
      pointer.vy = 0;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    lastPointerTime = now;

    brushSnowAt(x, y, pointer.vx, pointer.vy);
  }

  window.addEventListener('pointermove', (e) => {
    handlePointerMove(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 0) {
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    pointer.active = false;
  }, { passive: true });

  buildSprites();
  resize(true);
  initFlakes();
  start();

  window.addEventListener('resize', () => resize(false), { passive: true });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(() => {
      buildSprites();
      resize(true);
    }, 200);
  }, { passive: true });

  let scrollTimeout = null;
  window.addEventListener('scroll', () => {
    window.clearTimeout(scrollTimeout);
    scrollTimeout = window.setTimeout(updateSurfaces, 80);
  }, { passive: true });

  document.querySelectorAll('.tab[data-tab], .content-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.requestAnimationFrame(updateSurfaces);
    });
  });

  // Волновое счищение снега при закрытии музыкального плеера
  const musicWrap = document.getElementById('music-popover-wrap');
  const musicPlayerEl = document.getElementById('music-player');
  if (musicWrap && musicPlayerEl && typeof MutationObserver !== 'undefined') {
    let wasMusicOpen = musicWrap.classList.contains('open');
    const musicObserver = new MutationObserver(() => {
      const isOpen = musicWrap.classList.contains('open');
      if (wasMusicOpen && !isOpen) {
        updateSurfaces();
        animateSweepSnowFromElement(musicPlayerEl, 280);
      } else if (!wasMusicOpen && isOpen) {
        window.setTimeout(updateSurfaces, 300);
      }
      wasMusicOpen = isOpen;
    });
    musicObserver.observe(musicWrap, { attributes: true, attributeFilter: ['class'] });

    musicPlayerEl.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'transform') updateSurfaces();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  const lightbox = document.getElementById('gallery-lightbox');
  if (lightbox && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      if (lightbox.classList.contains('open')) stop();
      else if (!document.hidden) start();
    });
    observer.observe(lightbox, { attributes: true, attributeFilter: ['class'] });
  }
})();