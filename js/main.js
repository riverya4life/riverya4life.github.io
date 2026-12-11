(() => {
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const isMobile = window.matchMedia('(max-width: 600px)').matches;
  const tgPlatform = tg?.platform || '';
  const isMobileTg = tgPlatform === 'ios' || tgPlatform === 'android';

  function updateSafeAreas() {
    if (!tg) return;
    const safeTop = isMobileTg ? (tg.safeAreaInset?.top || 0) : 0;
    const contentTop = isMobileTg ? (tg.contentSafeAreaInset?.top || 0) : 0;
    const totalTop = safeTop + contentTop;
    document.documentElement.style.setProperty('--tg-safe-top', `${safeTop}px`);
    document.documentElement.style.setProperty('--tg-content-top', `${contentTop}px`);
    document.body.style.paddingTop = totalTop > 0 ? `${totalTop}px` : '';
  }

  function applyTelegramViewport() {
    if (!tg) return;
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

  if (tg) {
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
  }

  document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  function syncTgBackButton(tabId) {
    if (!tg?.BackButton) return;
    if (tabId && tabId !== 'links') {
      tg.BackButton.show();
    } else {
      tg.BackButton.hide();
    }
  }

  function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach((tab) => {
      const active = tab.dataset.tab === tabId;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-content').forEach((content) => {
      content.classList.toggle('active', content.id === `tab-${tabId}`);
    });
    syncTgBackButton(tabId);
  }

  if (tg?.BackButton) {
    tg.BackButton.onClick(() => {
      switchTab('links');
    });
    syncTgBackButton('links');
  }

  document.querySelectorAll('.tab[data-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (isMobileTg) applyTelegramViewport();
      switchTab(tab.dataset.tab);
    });
  });

  const t = (key) => (window.i18n ? window.i18n.t(key) : key);
  const splash = document.getElementById('splash');
  const audio = document.getElementById('music-audio');
  const player = document.getElementById('music-player');
  const title = document.getElementById('music-title');
  const toggle = document.getElementById('music-toggle');
  const icon = document.getElementById('music-icon');

  if (isMobile) {
    player?.remove();
    audio?.remove();
  }

  const playlist = [
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Blooming%20Iridescent%20Flower.mp3', title: 'Blooming Iridescent Flower' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Cynthoni%20Of%20Flames.mp3', title: 'Cynthoni Of Flames' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Existing%20Everywhere.mp3', title: 'Existing Everywhere' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Lexapro%20Doesn_t%20Work.mp3', title: 'Lexapro Doesn\'t Work' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Looming_Sorrow_Descent.mp3', title: 'Looming Sorrow Descent' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Lychee%20Ice.mp3', title: 'Lychee Ice' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Newlove.mp3', title: 'Newlove' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Pretty%20Cvnt.mp3', title: 'Pretty Cvnt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Shut%20Your%20Bitch%20Ass%20Up_%20PROLAPSE%20OF%20THE%20MIND.mp3', title: 'Shut Your Bitch Ass Up — PROLAPSE OF THE MIND' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/sick%2C%20twisted%2C%20demented.mp3', title: 'sick, twisted, demented' },
  ];

  let currentTrack = 0;
  let manuallyPaused = false;
  let initialRandomStartPending = true;

  function seekToRandomTime() {
    if (!initialRandomStartPending || !Number.isFinite(audio.duration) || audio.duration <= 1) return;

    const margin = Math.min(30, audio.duration * 0.1);
    const availableTime = Math.max(0, audio.duration - margin * 2);
    audio.currentTime = margin + Math.random() * availableTime;
    initialRandomStartPending = false;
  }

  function updateToggleLabel() {
    if (!toggle || !audio) return;
    const label = t(audio.paused ? 'music_play' : 'music_pause');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
  document.addEventListener('i18n:change', updateToggleLabel);
  updateToggleLabel();

  function loadTrack(index, randomStart = false) {
    const track = playlist[index];
    initialRandomStartPending = randomStart;
    audio.src = track.src;
    audio.load();
    title.removeAttribute('data-i18n');
    title.textContent = track.title;
  }

  function playTrack() {
    audio.play().then(() => {
      icon.className = 'fas fa-pause';
      updateToggleLabel();
    }).catch(() => {});
  }

  function pauseTrack() {
    audio.pause();
    icon.className = 'fas fa-play';
    updateToggleLabel();
  }

  function changeTrack(direction) {
    currentTrack = (currentTrack + direction + playlist.length) % playlist.length;
    loadTrack(currentTrack, false);
    if (!manuallyPaused) {
      const start = () => {
        audio.removeEventListener('canplay', start);
        playTrack();
      };
      audio.addEventListener('canplay', start);
    }
  }

  if (!isMobile) {
    loadTrack(currentTrack, true);
    audio.volume = 0.1;

    audio.addEventListener('loadedmetadata', seekToRandomTime);
    audio.addEventListener('canplay', seekToRandomTime);

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        manuallyPaused = false;
        playTrack();
      } else {
        manuallyPaused = true;
        pauseTrack();
      }
    });

    document.getElementById('music-prev').addEventListener('click', () => changeTrack(-1));
    document.getElementById('music-next').addEventListener('click', () => changeTrack(1));
    audio.addEventListener('ended', () => changeTrack(1));
  }

  if (splash) {
    let entered = false;
    const enter = () => {
      if (entered) return;
      entered = true;
      if (isMobileTg) applyTelegramViewport();
      tg?.HapticFeedback?.impactOccurred('light');
      splash.classList.add('hidden');
      document.body.classList.remove('splash-locked');
      if (!isMobile) {
        manuallyPaused = false;

        const startAfterLoad = () => {
          audio.removeEventListener('canplay', startAfterLoad);
          playTrack();
        };

        if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
          playTrack();
        } else {
          audio.addEventListener('canplay', startAfterLoad);
          audio.load();
        }
      }
      setTimeout(() => splash.remove(), 700);
    };
    splash.addEventListener('click', enter);
    splash.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        enter();
      }
    });
  } else if (isMobileTg) {
    document.addEventListener('click', applyTelegramViewport, { once: true });
  }

  if (!isMobile) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !audio.paused) pauseTrack();
      else if (!document.hidden && !manuallyPaused) playTrack();
    });
  }
})();
