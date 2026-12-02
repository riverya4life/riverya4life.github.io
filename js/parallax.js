/* Hero scroll dimming (Linktree Hero Style)
 * Движение параллакса выполняется нативно через CSS position: sticky (120fps на iOS).
 * JS управляет только затемнением баннера при скролле без изменения transform. */
(() => {
  const banner = document.getElementById('banner');
  const dimmer = document.getElementById('hero-dimmer');
  if (!banner || !dimmer) return;

  let bannerHeight = banner.offsetHeight || 470;
  let bannerTop = 0;
  let isMobile = window.innerWidth <= 600;
  let lastOpacity = -1;
  let ticking = false;

  function measure() {
    isMobile = window.innerWidth <= 600;
    bannerHeight = banner.offsetHeight || (isMobile ? 360 : 470);
    const rect = banner.getBoundingClientRect();
    bannerTop = rect.top + (window.scrollY || window.pageYOffset || 0);
  }

  function update() {
    ticking = false;

    const scrollY = window.scrollY || window.pageYOffset || 0;

    // На мобилке затемнение стартует позже и растянуто ближе к концу баннера,
    // чтобы не чернело раньше времени над блоком профиля и вкладок
    const startOffset = isMobile ? bannerHeight * 0.45 : 0;
    const dimSpan = isMobile ? bannerHeight * 0.9 : bannerHeight * 0.5;

    if (scrollY <= bannerTop + startOffset) {
      if (lastOpacity !== 0) {
        lastOpacity = 0;
        dimmer.style.opacity = '0';
      }
      return;
    }

    const scrolled = scrollY - (bannerTop + startOffset);
    const progress = Math.min(scrolled / dimSpan, 1);
    const nextOpacity = Math.round(progress * 100) / 100;

    if (nextOpacity !== lastOpacity) {
      lastOpacity = nextOpacity;
      dimmer.style.opacity = String(nextOpacity);
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  measure();
  update();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    lastOpacity = -1;
    onScroll();
  }, { passive: true });
  window.addEventListener('load', () => {
    measure();
    lastOpacity = -1;
    update();
  });
})();