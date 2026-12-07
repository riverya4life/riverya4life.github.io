/* Weighted hero selection and scroll dimming (Linktree Hero Style)
 * Движение параллакса выполняется нативно через CSS position: sticky (120fps на iOS).
 * JS выбирает баннер при загрузке и меняет затемнение при скролле без изменения transform. */
(() => {
  const banner = document.getElementById('banner');
  const dimmer = document.getElementById('hero-dimmer');
  if (!banner || !dimmer) return;

  const heroImage = banner.querySelector('.hero-img');
  const heroChoices = [
    { src: 'https://i.pinimg.com/originals/f1/51/20/f151207b520ad797f25cbeecb3878459.gif', weight: 1 },
    { src: 'https://i.pinimg.com/736x/83/29/33/83293315b5aa921d66b5f0a7905cbccd.jpg', weight: 5 },
    { src: 'https://i.pinimg.com/736x/1f/e3/65/1fe365e6db7ab638efed86ac06b2f2d7.jpg', weight: 2 },
    { src: 'https://i.pinimg.com/736x/28/79/2d/28792d17266e9e480037f92940fd6f8e.jpg', weight: 7 },
    { src: 'https://i.pinimg.com/originals/97/cd/af/97cdaf587db9446aad18e18093c63789.gif', weight: 80 },
    { src: 'https://i.pinimg.com/originals/b2/f3/56/b2f3564a561ea65080bd714e03143aed.gif', weight: 9 },
    { src: 'https://i.pinimg.com/originals/f0/7a/88/f07a88d94f852c5da7510574334e1f5a.gif', weight: 1 },
    { src: 'https://i.pinimg.com/originals/45/36/f4/4536f4855519cc389c9a4a219f43d481.gif', weight: 0.5 },
    { src: 'https://i.pinimg.com/1200x/b0/0a/fc/b00afc94bf7d35d34d6dc04453ff018d.jpg', weight: 0.1 },
    { src: 'https://i.pinimg.com/736x/e4/2a/52/e42a521928111b7ecdb2164f55d4a563.jpg', weight: 1 }
  ];

  if (heroImage && heroChoices.length) {
    const totalWeight = heroChoices.reduce((total, choice) => total + choice.weight, 0);
    const randomWeight = Math.random() * totalWeight;
    let accumulatedWeight = 0;
    const selectedHero = heroChoices.find(choice => {
      accumulatedWeight += choice.weight;
      return randomWeight < accumulatedWeight;
    }) || heroChoices[heroChoices.length - 1];
    let fallbackUsed = false;

    heroImage.addEventListener('error', () => {
      const fallbackSrc = heroImage.dataset.fallbackSrc;
      if (fallbackUsed || !fallbackSrc) return;
      fallbackUsed = true;
      heroImage.src = fallbackSrc;
    });
    heroImage.src = selectedHero.src;
  }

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