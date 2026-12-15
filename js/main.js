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

  const tg = window.Telegram?.WebApp;
  const isTelegramWebApp = Boolean(
    window.__IS_TELEGRAM_MINI_APP__ ||
    tg?.initData ||
    (tg?.platform && tg.platform !== 'unknown') ||
    /[#&?]tgWebApp(?:Data|Platform|Version)=/i.test(window.location.href)
  );

  if (isTelegramWebApp) {
    document.documentElement.classList.add('is-telegram');
  }

  const disableMusic = isTelegramWebApp || window.matchMedia('(max-width: 600px)').matches;
  const audio = document.getElementById('music-audio');
  const popoverWrap = document.getElementById('music-popover-wrap');
  const triggerBtn = document.getElementById('music-trigger-btn');
  const player = document.getElementById('music-player');
  const coverImg = document.getElementById('music-cover');
  const title = document.getElementById('music-title');
  const artistEl = document.getElementById('music-artist');
  const toggle = document.getElementById('music-toggle');
  const icon = document.getElementById('music-icon');
  const repeatBtn = document.getElementById('music-repeat');
  const listBtn = document.getElementById('music-list-btn');
  const playlistDrawer = document.getElementById('music-playlist-drawer');
  const playlistCloseBtn = document.getElementById('music-playlist-close');
  const playlistEl = document.getElementById('music-playlist');
  const progressBar = document.getElementById('music-progress-bar');
  const progressFill = document.getElementById('music-progress-fill');
  const currentTimeEl = document.getElementById('music-current-time');
  const totalTimeEl = document.getElementById('music-total-time');

  if (disableMusic) {
    popoverWrap?.remove();
    audio?.remove();
  }

  const DEFAULT_VOLUME = 0.05;
  const GITHUB_MUSIC_API = 'https://api.github.com/repos/riverya4life/riverya4life.github.io/contents/assets/music?ref=main';
  const PLAYLIST_CACHE_KEY = 'riverya4_music_playlist_v1';
  const AUDIO_EXT_RE = /\.(mp3|ogg|wav|flac|m4a)$/i;

  const DEFAULT_COVER = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#9c5a67" stop-opacity="0.28"/>
          <stop offset="65%" stop-color="#9c5a67" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#080808" stop-opacity="0"/>
        </radialGradient>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#ffffff" stroke-opacity="0.03" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="400" height="400" fill="#080808"/>
      <rect width="400" height="400" fill="url(#grid)"/>
      <rect width="400" height="400" fill="url(#glow)"/>
      <circle cx="200" cy="200" r="108" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
      <circle cx="200" cy="200" r="78" fill="none" stroke="#9c5a67" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="4 6"/>
      <circle cx="200" cy="200" r="46" fill="#0f0f0f" stroke="#9c5a67" stroke-opacity="0.45" stroke-width="1.5"/>
      <path d="M208 182v27.5a8.5 8.5 0 1 1-4-7.2V186l-14 3.5v23a8.5 8.5 0 1 1-4-7.2V185l22-5.5z" fill="#9c5a67" fill-opacity="0.9"/>
    </svg>
  `.trim());

  // Резервный список на случай, если GitHub API недоступен или исчерпан rate-limit
  const FALLBACK_PLAYLIST = [
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Blooming%20Iridescent%20Flower.mp3', title: 'Blooming Iridescent Flower', artist: 'Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Cynthoni%20Of%20Flames.mp3', title: 'Cynthoni Of Flames', artist: 'Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Existing%20Everywhere.mp3', title: 'Existing Everywhere', artist: 'Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Lexapro%20Doesn_t%20Work.mp3', title: 'Lexapro Doesn\'t Work', artist: 'Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Looming_Sorrow_Descent.mp3', title: 'Looming Sorrow Descent', artist: 'Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Lychee%20Ice.mp3', title: 'Lychee Ice', artist: 'Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Newlove.mp3', title: 'Newlove', artist: 'Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Pretty%20Cvnt.mp3', title: 'Pretty Cvnt', artist: 'Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/Shut%20Your%20Bitch%20Ass%20Up_%20PROLAPSE%20OF%20THE%20MIND.mp3', title: 'Shut Your Bitch Ass Up — PROLAPSE OF THE MIND', artist: 'Cynthoni' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/sick%2C%20twisted%2C%20demented.mp3', title: 'sick, twisted, demented', artist: 'Sewerslvt' },
    { src: 'https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/whatever.mp3', title: 'whatever', artist: 'Sewerslvt' },
  ];

  let playlist = [];

  function parseTrackFilename(filename) {
    const clean = filename
      .replace(AUDIO_EXT_RE, '')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const sepMatch = clean.match(/^(.+?)\s[-—–]\s(.+)$/);
    if (sepMatch) {
      return { artist: sepMatch[1].trim(), title: sepMatch[2].trim() };
    }
    return { artist: '', title: clean };
  }

  function formatPlaylistLabel(track) {
    return track.artist ? `${track.artist} — ${track.title}` : track.title;
  }

  async function fetchPlaylistFromGitHub() {
    try {
      const cached = sessionStorage.getItem(PLAYLIST_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}

    try {
      const res = await fetch(GITHUB_MUSIC_API, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);

      const items = await res.json();
      if (!Array.isArray(items)) throw new Error('Invalid response');

      const tracks = items
        .filter((item) => item.type === 'file' && AUDIO_EXT_RE.test(item.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
        .map((item) => {
          const meta = parseTrackFilename(item.name);
          return {
            src: item.download_url || `https://raw.githubusercontent.com/riverya4life/riverya4life.github.io/main/assets/music/${encodeURIComponent(item.name)}`,
            title: meta.title,
            artist: meta.artist,
          };
        });

      if (tracks.length === 0) throw new Error('No audio files found');

      try {
        sessionStorage.setItem(PLAYLIST_CACHE_KEY, JSON.stringify(tracks));
      } catch {}

      return tracks;
    } catch {
      return FALLBACK_PLAYLIST;
    }
  }

  // ============================================================
  // ПАРСЕР ID3v2 ИЗ MP3 (ОБЛОЖКА APIC + НАЗВАНИЕ TIT2 + АВТОР TPE1)
  // ============================================================
  const metaCache = new Map();
  let metaRequestId = 0;

  function decodeID3Text(bytes, start, end) {
    if (start >= end) return '';
    const encoding = bytes[start];
    const slice = bytes.subarray(start + 1, end);
    try {
      let decoderName = 'iso-8859-1';
      if (encoding === 1 || encoding === 2) decoderName = 'utf-16';
      else if (encoding === 3) decoderName = 'utf-8';
      return new TextDecoder(decoderName).decode(slice).replace(/\0+$/g, '').trim();
    } catch {
      return '';
    }
  }

  function parseID3Metadata(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 10) return null;
    if (bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return null;

    const version = bytes[3];
    const flags = bytes[5];
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);

    let offset = 10;
    const end = Math.min(bytes.length, 10 + tagSize);

    if (flags & 0x40) {
      if (offset + 4 > end) return null;
      const extSize =
        version === 4
          ? ((bytes[offset] & 0x7f) << 21) | ((bytes[offset + 1] & 0x7f) << 14) | ((bytes[offset + 2] & 0x7f) << 7) | (bytes[offset + 3] & 0x7f)
          : (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
      offset += version === 4 ? extSize : extSize + 4;
    }

    let coverUrl = null;
    let tagTitle = '';
    let tagArtist = '';
    let needMore = false;

    while (offset + 10 <= end) {
      if (bytes[offset] === 0) break;

      const frameId = String.fromCharCode(
        bytes[offset],
        bytes[offset + 1],
        bytes[offset + 2],
        bytes[offset + 3]
      );

      const frameSize =
        version === 4
          ? ((bytes[offset + 4] & 0x7f) << 21) |
            ((bytes[offset + 5] & 0x7f) << 14) |
            ((bytes[offset + 6] & 0x7f) << 7) |
            (bytes[offset + 7] & 0x7f)
          : (bytes[offset + 4] << 24) |
            (bytes[offset + 5] << 16) |
            (bytes[offset + 6] << 8) |
            bytes[offset + 7];

      if (frameSize <= 0) break;
      const frameDataStart = offset + 10;
      const frameDataEnd = frameDataStart + frameSize;

      if (frameDataEnd > bytes.length) {
        if (frameId === 'APIC' || frameId === 'TIT2' || frameId === 'TPE1') {
          needMore = true;
        }
        break;
      }

      if (frameId === 'TIT2' && !tagTitle) {
        tagTitle = decodeID3Text(bytes, frameDataStart, frameDataEnd);
      } else if (frameId === 'TPE1' && !tagArtist) {
        tagArtist = decodeID3Text(bytes, frameDataStart, frameDataEnd);
      } else if (frameId === 'APIC' && !coverUrl) {
        let p = frameDataStart;
        const encoding = bytes[p++];

        let mime = '';
        while (p < frameDataEnd && bytes[p] !== 0) {
          mime += String.fromCharCode(bytes[p++]);
        }
        p += 2;

        if (encoding === 1 || encoding === 2) {
          while (p + 1 < frameDataEnd && !(bytes[p] === 0 && bytes[p + 1] === 0)) {
            p += 2;
          }
          p += 2;
        } else {
          while (p < frameDataEnd && bytes[p] !== 0) {
            p++;
          }
          p++;
        }

        if (p < frameDataEnd) {
          const imgData = bytes.subarray(p, frameDataEnd);
          const mimeType = mime && mime.includes('/') ? mime : 'image/jpeg';
          coverUrl = URL.createObjectURL(new Blob([imgData], { type: mimeType }));
        }
      }

      offset = frameDataEnd;
    }

    if (needMore) return 'NEED_MORE';
    return { coverUrl, tagTitle, tagArtist };
  }

  async function extractMetadataFromMp3(src) {
    if (metaCache.has(src)) return metaCache.get(src);

    try {
      const res = await fetch(src, { headers: { Range: 'bytes=0-524287' } });
      if (!res.ok && res.status !== 206) throw new Error('Fetch failed');
      const buf = await res.arrayBuffer();
      let result = parseID3Metadata(buf);

      if (result === 'NEED_MORE') {
        const resFull = await fetch(src, { headers: { Range: 'bytes=0-2621439' } });
        const bufFull = await resFull.arrayBuffer();
        result = parseID3Metadata(bufFull);
      }

      const finalMeta = result && result !== 'NEED_MORE'
        ? {
            coverUrl: result.coverUrl || DEFAULT_COVER,
            tagTitle: result.tagTitle || '',
            tagArtist: result.tagArtist || '',
          }
        : { coverUrl: DEFAULT_COVER, tagTitle: '', tagArtist: '' };

      metaCache.set(src, finalMeta);
      return finalMeta;
    } catch {
      const fallbackMeta = { coverUrl: DEFAULT_COVER, tagTitle: '', tagArtist: '' };
      metaCache.set(src, fallbackMeta);
      return fallbackMeta;
    }
  }

  let currentTrack = 0;
  let manuallyPaused = false;
  let initialRandomStartPending = true;
  let isRepeat = false;
  let pendingPlayOnReady = false;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateProgressUI() {
    if (!audio || !progressFill || !currentTimeEl) return;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    const pct = audio.duration ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0;
    progressFill.style.width = `${pct}%`;
    progressBar?.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  function seekToRandomTime() {
    if (!initialRandomStartPending || !Number.isFinite(audio.duration) || audio.duration <= 1) return;

    const margin = Math.min(30, audio.duration * 0.1);
    const availableTime = Math.max(0, audio.duration - margin * 2);
    audio.currentTime = margin + Math.random() * availableTime;
    initialRandomStartPending = false;
    updateProgressUI();
  }

  function updateToggleLabel() {
    if (!toggle || !audio) return;
    const label = t(audio.paused ? 'music_play' : 'music_pause');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
  document.addEventListener('i18n:change', updateToggleLabel);
  updateToggleLabel();

  function closePlaylist() {
    if (!playlistDrawer || !listBtn) return;
    playlistDrawer.classList.remove('open');
    listBtn.classList.remove('active');
    listBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePopover(forceOpen) {
    if (!popoverWrap || !triggerBtn) return;
    const open = typeof forceOpen === 'boolean' ? forceOpen : !popoverWrap.classList.contains('open');
    popoverWrap.classList.toggle('open', open);
    triggerBtn.classList.toggle('active', open);
    triggerBtn.setAttribute('aria-expanded', String(open));
    if (!open) closePlaylist();
  }

  function renderPlaylist() {
    if (!playlistEl) return;
    playlistEl.innerHTML = '';
    playlist.forEach((track, idx) => {
      const li = document.createElement('li');
      li.textContent = formatPlaylistLabel(track);
      li.classList.toggle('active', idx === currentTrack);
      li.addEventListener('click', () => {
        currentTrack = idx;
        manuallyPaused = false;
        loadTrack(currentTrack, false);
        const start = () => {
          audio.removeEventListener('canplay', start);
          playTrack();
        };
        audio.addEventListener('canplay', start);
      });
      playlistEl.appendChild(li);
    });
  }

  function preloadPlaylistMetadata() {
    playlist.forEach((track, idx) => {
      extractMetadataFromMp3(track.src).then((meta) => {
        let updated = false;
        if (meta.tagTitle && track.title !== meta.tagTitle) {
          track.title = meta.tagTitle;
          updated = true;
        }
        if (meta.tagArtist && track.artist !== meta.tagArtist) {
          track.artist = meta.tagArtist;
          updated = true;
        }
        if (updated) {
          const li = playlistEl?.children[idx];
          if (li) li.textContent = formatPlaylistLabel(track);
          if (idx === currentTrack) {
            title.textContent = track.title;
            if (artistEl) {
              artistEl.textContent = track.artist;
              artistEl.style.display = track.artist ? '' : 'none';
            }
          }
        }
      });
    });
  }

  function loadTrack(index, randomStart = false) {
    const track = playlist[index];
    if (!track) return;

    initialRandomStartPending = randomStart;
    audio.src = track.src;
    audio.load();
    title.removeAttribute('data-i18n');
    title.textContent = track.title;
    if (artistEl) {
      artistEl.textContent = track.artist;
      artistEl.style.display = track.artist ? '' : 'none';
    }
    if (currentTimeEl) currentTimeEl.textContent = '0:00';
    if (totalTimeEl) totalTimeEl.textContent = '0:00';
    if (progressFill) progressFill.style.width = '0%';

    const reqId = ++metaRequestId;
    extractMetadataFromMp3(track.src).then((meta) => {
      if (reqId !== metaRequestId) return;

      if (coverImg) coverImg.src = meta.coverUrl;
      if (meta.tagTitle) {
        track.title = meta.tagTitle;
        title.textContent = meta.tagTitle;
      }
      if (meta.tagArtist) {
        track.artist = meta.tagArtist;
        if (artistEl) {
          artistEl.textContent = meta.tagArtist;
          artistEl.style.display = '';
        }
      }

      const li = playlistEl?.children[index];
      if (li) {
        li.textContent = formatPlaylistLabel(track);
      }
    });

    playlistEl?.querySelectorAll('li').forEach((li, i) => {
      li.classList.toggle('active', i === index);
    });
  }

  function playTrack() {
    if (disableMusic || !audio) return;
    if (!audio.src) {
      pendingPlayOnReady = true;
      return;
    }
    audio.play().then(() => {
      icon.className = 'fas fa-pause';
      updateToggleLabel();
    }).catch(() => {});
  }

  function pauseTrack() {
    if (!audio) return;
    pendingPlayOnReady = false;
    audio.pause();
    icon.className = 'fas fa-play';
    updateToggleLabel();
  }

  function changeTrack(direction) {
    if (playlist.length === 0) return;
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

  if (!disableMusic) {
    audio.volume = DEFAULT_VOLUME;

    fetchPlaylistFromGitHub().then((tracks) => {
      playlist = tracks;
      renderPlaylist();
      loadTrack(currentTrack, true);
      preloadPlaylistMetadata();

      if (pendingPlayOnReady && !manuallyPaused) {
        pendingPlayOnReady = false;
        const start = () => {
          audio.removeEventListener('canplay', start);
          playTrack();
        };
        audio.addEventListener('canplay', start);
      }
    });

    triggerBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover();
    });

    player?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    audio.addEventListener('loadedmetadata', () => {
      if (totalTimeEl) totalTimeEl.textContent = formatTime(audio.duration);
      seekToRandomTime();
    });
    audio.addEventListener('canplay', seekToRandomTime);
    audio.addEventListener('timeupdate', updateProgressUI);

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        manuallyPaused = false;
        playTrack();
      } else {
        manuallyPaused = true;
        pauseTrack();
      }
    });

    repeatBtn?.addEventListener('click', () => {
      isRepeat = !isRepeat;
      audio.loop = isRepeat;
      repeatBtn.classList.toggle('active', isRepeat);
      repeatBtn.setAttribute('aria-pressed', String(isRepeat));
    });

    listBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = playlistDrawer.classList.toggle('open');
      listBtn.classList.toggle('active', isOpen);
      listBtn.setAttribute('aria-expanded', String(isOpen));
    });

    playlistCloseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      closePlaylist();
    });

    playlistDrawer?.addEventListener('wheel', (e) => {
      e.stopPropagation();
      const { scrollTop, scrollHeight, clientHeight } = playlistDrawer;
      const atTop = scrollTop <= 0 && e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom || scrollHeight <= clientHeight) {
        e.preventDefault();
      }
    }, { passive: false });

    playlistDrawer?.addEventListener('touchmove', (e) => {
      e.stopPropagation();
    }, { passive: true });

    document.addEventListener('click', (e) => {
      if (
        playlistDrawer?.classList.contains('open') &&
        !playlistDrawer.contains(e.target) &&
        !listBtn.contains(e.target)
      ) {
        closePlaylist();
        return;
      }
      if (popoverWrap?.classList.contains('open') && !popoverWrap.contains(e.target)) {
        togglePopover(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (playlistDrawer?.classList.contains('open')) {
          closePlaylist();
        } else if (popoverWrap?.classList.contains('open')) {
          togglePopover(false);
        }
      }
    });

    progressBar?.addEventListener('click', (e) => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const rect = progressBar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
      updateProgressUI();
    });

    document.getElementById('music-prev').addEventListener('click', () => changeTrack(-1));
    document.getElementById('music-next').addEventListener('click', () => changeTrack(1));
    audio.addEventListener('ended', () => {
      if (!isRepeat) changeTrack(1);
    });
  }

  if (splash) {
    let entered = false;
    const enter = () => {
      if (entered) return;
      entered = true;
      splash.classList.add('hidden');
      document.body.classList.remove('splash-locked');
      if (!disableMusic) {
        manuallyPaused = false;

        if (!audio.src) {
          pendingPlayOnReady = true;
        } else if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
          playTrack();
        } else {
          const startAfterLoad = () => {
            audio.removeEventListener('canplay', startAfterLoad);
            playTrack();
          };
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

  if (!disableMusic) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !audio.paused) pauseTrack();
      else if (!document.hidden && !manuallyPaused) playTrack();
    });
  }
})();