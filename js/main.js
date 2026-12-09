(() => {
  document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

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

  const t = (key) => (window.i18n ? window.i18n.t(key) : key);
  const splash = document.getElementById('splash');
  const isMobile = window.matchMedia('(max-width: 600px)').matches;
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
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Cynthoni%20Of%20Flames%20-%20Cynthoni.mp3', title: 'Cynthoni Of Flames — Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Lexapro%20Doesn_t%20Work%20-%20Cynthoni.mp3', title: 'Lexapro Doesn_t Work — Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Newlove%20-%20Sewerslvt.mp3', title: 'Newlove — Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Pretty%20Cvnt%20-%20Sewerslvt.mp3', title: 'Pretty Cvnt — Sewerslvt' }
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
  }

  if (!isMobile) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !audio.paused) pauseTrack();
      else if (!document.hidden && !manuallyPaused) playTrack();
    });
  }
})();