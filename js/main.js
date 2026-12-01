(() => {
  // 1. Переключение вкладок
  function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach((tab) => {
      const active = tab.dataset.tab === tabId;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-content').forEach((content) => {
      content.classList.toggle('active', content.id === `tab-${tabId}`);
    });
  }

  document.querySelectorAll('.tab[data-tab]').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  // 2. Параллакс баннера при скролле (с плавной дотяжкой на iOS)
  const banner = document.getElementById('banner');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const BASE_SCALE = 1.042;
  const SCALE_DELTA = 0.04;
  const LERP_FACTOR = isIOS ? 0.18 : 0.28;

  let rafId = null;
  let current = {
    bgOffset: 0,
    bgScale: BASE_SCALE,
    opacity: 1,
    brightness: 1,
  };

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  function getTargetState() {
    const scrollY = Math.max(window.scrollY || window.pageYOffset || 0, 0);
    const bannerHeight = banner.offsetHeight || 460;
    const fadeProgress = Math.min(Math.max(scrollY / (bannerHeight * 0.75), 0), 1);
    const moveProgress = Math.min(Math.max(scrollY / bannerHeight, 0), 1);

    return {
      bgOffset: scrollY * 0.36,
      bgScale: BASE_SCALE + moveProgress * SCALE_DELTA,
      opacity: 1 - fadeProgress,
      brightness: 1 - fadeProgress * 0.85,
    };
  }

  function applyState(state) {
    banner.style.setProperty('--parallax-y', `${state.bgOffset.toFixed(2)}px`);
    banner.style.setProperty('--parallax-scale', state.bgScale.toFixed(4));
    banner.style.setProperty('--opacity', state.opacity.toFixed(3));
    banner.style.setProperty('--brightness', state.brightness.toFixed(3));
  }

  function tick() {
    if (!banner || prefersReducedMotion) {
      rafId = null;
      return;
    }

    const target = getTargetState();
    current.bgOffset = lerp(current.bgOffset, target.bgOffset, LERP_FACTOR);
    current.bgScale = lerp(current.bgScale, target.bgScale, LERP_FACTOR);
    current.opacity = lerp(current.opacity, target.opacity, LERP_FACTOR);
    current.brightness = lerp(current.brightness, target.brightness, LERP_FACTOR);

    applyState(current);

    const settled =
      Math.abs(target.bgOffset - current.bgOffset) < 0.08 &&
      Math.abs(target.bgScale - current.bgScale) < 0.0002 &&
      Math.abs(target.opacity - current.opacity) < 0.002 &&
      Math.abs(target.brightness - current.brightness) < 0.002;

    if (!settled) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      current = { ...target };
      applyState(current);
      rafId = null;
    }
  }

  function scheduleUpdate() {
    if (!banner || prefersReducedMotion) return;
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  if (banner && !prefersReducedMotion) {
    current = getTargetState();
    applyState(current);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
  }

  // 3. Экран входа (Splash)
  const splash = document.getElementById("splash");
  if (splash) {
    let entered = false;
    const enter = () => {
      if (entered) return;
      entered = true;
      splash.classList.add("hidden");
      document.body.classList.remove("splash-locked");
      setTimeout(() => splash.remove(), 700);
    };
    splash.addEventListener("click", enter);
    splash.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        enter();
      }
    });
  }
})();