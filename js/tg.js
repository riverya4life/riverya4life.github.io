(() => {
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (!tg) return;

  const tgPlatform = tg.platform || '';
  const isTelegramMiniApp = Boolean(
    tg.initData ||
    (tgPlatform && tgPlatform !== 'unknown') ||
    /[#&?]tgWebApp(?:Data|Platform|Version)=/i.test(window.location.href)
  );

  if (isTelegramMiniApp) {
    window.__IS_TELEGRAM_MINI_APP__ = true;
    document.documentElement.classList.add('is-telegram');
  }

  const isMobileTg = tgPlatform === 'ios' || tgPlatform === 'android';

  function updateSafeAreas() {
    const safeTop = isMobileTg ? (tg.safeAreaInset?.top || 0) : 0;
    const contentTop = isMobileTg ? (tg.contentSafeAreaInset?.top || 0) : 0;
    const totalTop = safeTop + contentTop;

    document.documentElement.style.setProperty('--tg-safe-top', `${safeTop}px`);
    document.documentElement.style.setProperty('--tg-content-top', `${contentTop}px`);
    document.body.style.paddingTop = totalTop > 0 ? `${totalTop}px` : '';
  }

  function applyTelegramViewport() {
    try {
      if (isMobileTg) {
        tg.expand?.();
        if (!tg.isFullscreen && typeof tg.requestFullscreen === 'function') {
          tg.requestFullscreen();
        }
      } else {
        if (tg.isFullscreen && typeof tg.exitFullscreen === 'function') {
          tg.exitFullscreen();
        }
      }
    } catch (_) {}

    setTimeout(updateSafeAreas, 100);
    setTimeout(updateSafeAreas, 350);
  }

  function syncTgBackButton(tabId) {
    if (!tg.BackButton) return;
    if (tabId && tabId !== 'links') {
      tg.BackButton.show();
    } else {
      tg.BackButton.hide();
    }
  }

  tg.ready();
  applyTelegramViewport();
  tg.setHeaderColor?.('#0b0b0f');
  tg.setBackgroundColor?.('#0b0b0f');

  if (isMobileTg) {
    tg.disableVerticalSwipes?.();
  }

  updateSafeAreas();
  tg.onEvent?.('safeAreaChanged', updateSafeAreas);
  tg.onEvent?.('contentSafeAreaChanged', updateSafeAreas);
  tg.onEvent?.('fullscreenChanged', updateSafeAreas);

  if (tg.BackButton) {
    tg.BackButton.onClick(() => {
      const linksTab = document.querySelector('.tab[data-tab="links"]');
      if (linksTab) {
        linksTab.click();
      } else {
        syncTgBackButton('links');
      }
    });
    syncTgBackButton('links');
  }

  document.querySelectorAll('.tab[data-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (isMobileTg) applyTelegramViewport();
      syncTgBackButton(tab.dataset.tab);
    });
  });

  const splash = document.getElementById('splash');
  if (splash) {
    let entered = false;
    const onEnter = () => {
      if (entered) return;
      entered = true;
      if (isMobileTg) applyTelegramViewport();
      tg.HapticFeedback?.impactOccurred('light');
    };

    splash.addEventListener('click', onEnter);
    splash.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        onEnter();
      }
    });
  } else if (isMobileTg) {
    document.addEventListener('click', applyTelegramViewport, { once: true });
  }
})();