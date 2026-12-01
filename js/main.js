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

  // 2. Параллакс баннера при скролле (в стиле Linktree)
  const banner = document.getElementById('banner');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let isTicking = false;

  function updateParallax() {
    if (!banner || prefersReducedMotion) return;

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const bannerHeight = banner.offsetHeight || 460;
    // Полное затухание достигается чуть раньше конца высоты баннера (на 75%),
    // чтобы к моменту прокрутки до вкладок фон был идеально чёрным
    const fadeProgress = Math.min(Math.max(scrollY / (bannerHeight * 0.75), 0), 1);
    const moveProgress = Math.min(Math.max(scrollY / bannerHeight, 0), 1);

    const bgOffset = scrollY * 0.36;
    const bgScale = 1.042 + moveProgress * 0.04;
    const opacity = 1 - fadeProgress;
    const brightness = 1 - fadeProgress * 0.85;

    banner.style.setProperty('--parallax-y', `${bgOffset.toFixed(1)}px`);
    banner.style.setProperty('--parallax-scale', bgScale.toFixed(3));
    banner.style.setProperty('--opacity', opacity.toFixed(3));
    banner.style.setProperty('--brightness', brightness.toFixed(3));

    isTicking = false;
  }

  if (banner && !prefersReducedMotion) {
    updateParallax();
    window.addEventListener('scroll', () => {
      if (!isTicking) {
        window.requestAnimationFrame(updateParallax);
        isTicking = true;
      }
    }, { passive: true });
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