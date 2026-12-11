(() => {
  const overlay = document.getElementById('gallery-lightbox');
  const viewer = document.getElementById('gallery-lightbox-image');
  const closeBtn = overlay?.querySelector('.gallery-close');
  const previousBtn = overlay?.querySelector('.gallery-nav-prev');
  const nextBtn = overlay?.querySelector('.gallery-nav-next');
  const nsfwConsent = document.getElementById('nsfw-consent');
  const consentAcceptBtn = nsfwConsent?.querySelector('[data-consent-choice="accept"]');
  const consentDeclineBtn = nsfwConsent?.querySelector('[data-consent-choice="decline"]');
  if (!overlay || !viewer || !closeBtn || !nsfwConsent || !consentAcceptBtn || !consentDeclineBtn) return;

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let previousPageState = null;
  let currentGalleryItem = null;
  let consentScrollState = null;
  let nsfwConsentAccepted = false;

  const GITHUB_GALLERY = {
    owner: 'riverya4life',
    repo: 'riverya4life.github.io',
    branch: 'main',
    folder: 'assets'
  };
  const galleryGrid = document.getElementById('github-gallery-grid');

  let selectedContentCategory = 'sfw';
  const galleryImageExtensions = /\.(avif|gif|jpe?g|png|webp|bmp)$/i;
  const galleryStatus = document.createElement('div');
  galleryStatus.className = 'gallery-source-status';
  galleryStatus.setAttribute('role', 'status');
  const contentEmptyStatus = document.createElement('div');
  contentEmptyStatus.className = 'gallery-source-status';
  contentEmptyStatus.dataset.i18n = 'content_empty';
  contentEmptyStatus.textContent = 'В этой категории пока нет изображений.';

  const getBaseCategory = filename => {
    if (/nsfw/i.test(filename)) return 'nsfw';
    if (/meme|brown-dog-closeup-photo/i.test(filename)) return 'memes';
    return 'sfw';
  };

  const getContentCategory = filename => {
    const nyOverride = window.NewYearSystem?.resolveCategoryOverride(filename);
    return nyOverride || getBaseCategory(filename);
  };

  const recategorizeGalleryItems = () => {
    if (!galleryGrid) return;
    galleryGrid.querySelectorAll('.gallery-item').forEach(item => {
      const filename = item.dataset.filename || '';
      if (filename) {
        item.dataset.contentCategory = getContentCategory(filename);
      }
    });
  };

  const isGitHubGalleryConfigured = () =>
    GITHUB_GALLERY.owner !== 'YOUR_GITHUB_USERNAME' &&
    GITHUB_GALLERY.repo !== 'YOUR_REPOSITORY' &&
    Boolean(GITHUB_GALLERY.owner && GITHUB_GALLERY.repo && GITHUB_GALLERY.folder);

  const filenameToAlt = filename => filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const applyContentFilter = category => {
    if (!galleryGrid) return;
    selectedContentCategory = category;
    galleryGrid.querySelectorAll('.gallery-item').forEach(item => {
      item.hidden = (item.dataset.contentCategory || 'sfw') !== category;
    });
    document.querySelectorAll('.content-filter-btn').forEach(button => {
      button.classList.toggle('active', button.dataset.contentFilter === category);
    });
    const hasVisibleImages = [...galleryGrid.querySelectorAll('.gallery-item')].some(item => !item.hidden);
    const isLoading = galleryStatus.isConnected && !galleryStatus.classList.contains('error');
    if (hasVisibleImages || isLoading) {
      contentEmptyStatus.remove();
    } else if (!contentEmptyStatus.isConnected) {
      galleryGrid.appendChild(contentEmptyStatus);
    }
  };

  let contentFilterTimer = 0;
  let pendingContentCategory = null;
  const transitionContentFilter = category => {
    if (!galleryGrid) return;
    window.clearTimeout(contentFilterTimer);
    if (category === selectedContentCategory || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pendingContentCategory = null;
      applyContentFilter(category);
      galleryGrid?.classList.remove('is-transitioning');
      return;
    }

    pendingContentCategory = category;
    galleryGrid.classList.add('is-transitioning');
    contentFilterTimer = window.setTimeout(() => {
      applyContentFilter(pendingContentCategory);
      pendingContentCategory = null;
      requestAnimationFrame(() => galleryGrid.classList.remove('is-transitioning'));
    }, 160);
  };

  /* Спойлер как в Telegram: мерцающие частицы поверх размытого изображения */
  const spoilerFx = (() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const active = new Set();
    let raf = 0;
    let lastTime = 0;

    const spawn = (p, w, h, scatterAge) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 8 + Math.random() * 28;
      p.x = Math.random() * w;
      p.y = Math.random() * h;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.max = 0.5 + Math.random() * 1.2;
      p.age = scatterAge ? Math.random() * p.max : 0;
      p.size = Math.random() < 0.2 ? 1.7 : 1.15;
    };

    const resize = fx => {
      const w = fx.item.clientWidth;
      const h = fx.item.clientHeight;
      if (!w || !h) { fx.w = fx.h = 0; return; }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fx.w = w; fx.h = h; fx.dpr = dpr;
      fx.canvas.width = Math.round(w * dpr);
      fx.canvas.height = Math.round(h * dpr);
      const count = Math.min(900, Math.round((w * h) / 60));
      while (fx.particles.length < count) {
        const p = {};
        spawn(p, w, h, true);
        fx.particles.push(p);
      }
      fx.particles.length = count;
      if (reduceMotion) draw(fx, 0, performance.now());
    };

    const dispose = fx => {
      active.delete(fx);
      io.unobserve(fx.item);
      ro.unobserve(fx.item);
      fx.canvas.remove();
      fx.item._fx = null;
    };

    const draw = (fx, dt, now) => {
      if (!fx.w) return;
      const { ctx, w, h, particles } = fx;
      ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';

      let radius = -1;
      if (fx.reveal) {
        const t = Math.min((now - fx.reveal.start) / fx.reveal.dur, 1);
        radius = (1 - Math.pow(1 - t, 3)) * fx.reveal.maxR;
        if (t >= 1) { dispose(fx); return; }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.max) spawn(p, w, h, false);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        let alpha = Math.sin(Math.PI * Math.min(p.age / p.max, 1)) * 0.95;
        if (radius >= 0) {
          const d = Math.hypot(p.x - fx.reveal.x, p.y - fx.reveal.y);
          alpha *= Math.min(Math.max((d - radius) / 40, 0), 1);
        }
        if (alpha <= 0.02) continue;
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };

    const frame = now => {
      raf = 0;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;
      let anyVisible = false;
      [...active].forEach(fx => {
        if (!fx.visible) return;
        anyVisible = true;
        draw(fx, dt, now);
      });
      if (anyVisible || [...active].some(fx => fx.visible)) raf = requestAnimationFrame(frame);
      else lastTime = 0;
    };

    const schedule = () => {
      if (reduceMotion || raf || !active.size) return;
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const fx = entry.target._fx;
        if (fx) fx.visible = entry.isIntersecting;
      });
      schedule();
    });
    const ro = new ResizeObserver(entries => {
      entries.forEach(entry => {
        const fx = entry.target._fx;
        if (fx) resize(fx);
      });
    });

    return {
      attach(item) {
        const canvas = document.createElement('canvas');
        canvas.className = 'gallery-spoiler-fx';
        canvas.setAttribute('aria-hidden', 'true');
        item.appendChild(canvas);
        const fx = { item, canvas, ctx: canvas.getContext('2d'), particles: [], visible: false, w: 0, h: 0, dpr: 1, reveal: null };
        item._fx = fx;
        active.add(fx);
        io.observe(item);
        ro.observe(item);
        return fx;
      },
      reveal(item, x, y) {
        const fx = item._fx;
        if (!fx) return;
        if (reduceMotion) { dispose(fx); return; }
        const maxR = Math.hypot(Math.max(x, fx.w - x), Math.max(y, fx.h - y)) + 40;
        fx.reveal = { x, y, start: performance.now(), dur: 700, maxR };
        fx.visible = true;
        schedule();
      }
    };
  })();

  const createGalleryCard = (imageUrl, filename) => {
    const alt = filenameToAlt(filename);
    const isSpoiler = /nsfw/i.test(filename);
    const button = document.createElement('button');
    button.className = `gallery-item${isSpoiler ? ' is-spoiler' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', isSpoiler ? 'Показать изображение со спойлером' : `Открыть: ${alt}`);
    button.dataset.filename = filename;
    button.dataset.galleryAlt = alt;
    button.dataset.contentCategory = getContentCategory(filename);
    if (isSpoiler) button.setAttribute('aria-expanded', 'false');
    button.dataset.gallerySrc = imageUrl;
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = isSpoiler ? 'Изображение со спойлером' : alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    button.appendChild(img);
    if (isSpoiler) {
      const label = document.createElement('span');
      label.className = 'gallery-spoiler-label';
      label.textContent = 'Спойлер 18+';
      label.setAttribute('aria-hidden', 'true');
      button.appendChild(label);
      spoilerFx.attach(button);
    }
    return button;
  };

  const renderGalleryEntries = entries => {
    if (!galleryGrid) return;
    galleryGrid.querySelectorAll('.gallery-item').forEach(card => card.remove());
    entries.forEach(entry => galleryGrid.appendChild(createGalleryCard(entry.url, entry.name)));
    galleryStatus.remove();
    applyContentFilter(selectedContentCategory);
  };

  const loadGitHubGallery = async () => {
    if (!galleryGrid || !isGitHubGalleryConfigured()) return;
    galleryStatus.classList.remove('error');
    galleryStatus.textContent = 'Загружаю изображения из GitHub…';
    galleryGrid.prepend(galleryStatus);
    const encodedPath = GITHUB_GALLERY.folder.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    const endpoint = `https://api.github.com/repos/${encodeURIComponent(GITHUB_GALLERY.owner)}/${encodeURIComponent(GITHUB_GALLERY.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(GITHUB_GALLERY.branch)}`;
    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(response.status === 404 ? 'Репозиторий или папка не найдены.' : `GitHub API: ${response.status}`);
      const entries = await response.json();
      if (!Array.isArray(entries)) throw new Error('Указанный путь должен вести к папке.');
      const images = entries
        .filter(entry => entry.type === 'file' && entry.name.toLowerCase() !== 'favicon.png' && galleryImageExtensions.test(entry.name) && entry.download_url)
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
        .map(entry => ({ name: entry.name, url: entry.download_url }));
      if (!images.length) throw new Error('В выбранной папке нет поддерживаемых изображений.');
      renderGalleryEntries(images);
    } catch (error) {
      console.warn('[GitHub Gallery]', error);
      galleryStatus.classList.add('error');
      galleryStatus.textContent = `Не удалось загрузить галерею: ${error.message} Показаны резервные изображения.`;
      applyContentFilter(selectedContentCategory);
    }
  };

  // Инициализация новогоднего модуля и связка с галереей
  const nyController = window.NewYearSystem?.init({
    onStateChange: ({ activePeriod }) => {
      recategorizeGalleryItems();
      if (!activePeriod && selectedContentCategory === 'new-year') {
        selectedContentCategory = 'sfw';
      }
      applyContentFilter(selectedContentCategory);
    }
  });

  // Подписка на события Debug-панели
  if (window.SiteDebug) {
    window.SiteDebug.onLocalFilesLoaded = entries => renderGalleryEntries(entries);
    window.SiteDebug.onDateModeChanged = () => nyController?.sync(true);
    window.SiteDebug.onReloadGitHub = () => loadGitHubGallery();
    window.SiteDebug.onResetNsfwConsent = () => {
      nsfwConsentAccepted = false;
      if (selectedContentCategory === 'nsfw') {
        applyContentFilter('sfw');
      }
    };
  }

  document.querySelectorAll('.content-filter-btn').forEach(button => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      const category = button.dataset.contentFilter;
      if (category === 'new-year' && !window.NewYearSystem?.isActivePeriod()) return;
      if (category === 'nsfw' && selectedContentCategory !== 'nsfw' && !nsfwConsentAccepted) {
        nsfwConsent.showModal();
        lockConsentScroll();
        return;
      }
      transitionContentFilter(category);
    });
  });

  let consentClosing = false;
  let consentChoice = 'decline';
  const dismissConsent = choice => {
    if (!nsfwConsent.open || consentClosing) return;
    consentChoice = choice;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nsfwConsent.close(choice);
      return;
    }
    consentClosing = true;
    nsfwConsent.classList.add('is-closing');
  };
  consentAcceptBtn.addEventListener('click', () => dismissConsent('accept'));
  consentDeclineBtn.addEventListener('click', () => dismissConsent('decline'));
  nsfwConsent.addEventListener('cancel', event => {
    event.preventDefault();
    dismissConsent('decline');
  });
  nsfwConsent.addEventListener('animationend', event => {
    if (event.target === nsfwConsent && event.animationName === 'nsfwConsentOut' && consentClosing) {
      nsfwConsent.close(consentChoice);
    }
  });
  nsfwConsent.addEventListener('close', () => {
    unlockConsentScroll();
    nsfwConsent.classList.remove('is-closing');
    consentClosing = false;
    if (nsfwConsent.returnValue === 'accept') {
      nsfwConsentAccepted = true;
      transitionContentFilter('nsfw');
    }
  });

  loadGitHubGallery();

  let zoom = 1, panX = 0, panY = 0, dragging = false, lastX = 0, lastY = 0;
  let dragPointerId = null, pinchStartDistance = 0, pinchStartZoom = 1, suppressClickUntil = 0;
  let suppressGalleryClickUntil = 0;
  let galleryLongPressTimer = 0;
  const activePointers = new Map();
  const minZoom = 1, maxZoom = 4;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const updateViewerHeight = () => {
    if (!overlay.classList.contains('open')) return;
    const height = window.visualViewport?.height || window.innerHeight;
    overlay.style.setProperty('--lightbox-height', `${Math.round(height)}px`);
  };

  const getContentBounds = () => {
    const rect = overlay.getBoundingClientRect();
    const style = getComputedStyle(overlay);
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingRight = parseFloat(style.paddingRight) || 0;
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingBottom = parseFloat(style.paddingBottom) || 0;
    return {
      centerX: rect.left + paddingLeft + (overlay.clientWidth - paddingLeft - paddingRight) / 2,
      centerY: rect.top + paddingTop + (overlay.clientHeight - paddingTop - paddingBottom) / 2,
      width: overlay.clientWidth - paddingLeft - paddingRight,
      height: overlay.clientHeight - paddingTop - paddingBottom
    };
  };

  const clampPan = () => {
    const bounds = getContentBounds();
    const maxX = Math.max(0, (viewer.offsetWidth * zoom - bounds.width) / 2);
    const maxY = Math.max(0, (viewer.offsetHeight * zoom - bounds.height) / 2);
    panX = clamp(panX, -maxX, maxX);
    panY = clamp(panY, -maxY, maxY);
  };

  const render = () => {
    if (zoom <= minZoom) {
      zoom = minZoom;
      panX = 0;
      panY = 0;
    } else {
      clampPan();
    }
    viewer.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
    overlay.classList.toggle('zoomed', zoom > 1.01);
  };

  const resetZoom = () => {
    zoom = minZoom;
    panX = 0;
    panY = 0;
    render();
  };

  const getVisibleGalleryItems = () =>
    galleryGrid ? [...galleryGrid.querySelectorAll('.gallery-item:not([hidden])')] : [];

  const updateGalleryNavigation = () => {
    const hasMultipleImages = getVisibleGalleryItems().length > 1;
    if (previousBtn) previousBtn.hidden = !hasMultipleImages;
    if (nextBtn) nextBtn.hidden = !hasMultipleImages;
  };

  const showGalleryItem = item => {
    currentGalleryItem = item;
    viewer.src = item.dataset.gallerySrc || item.querySelector('img')?.src || '';
    viewer.alt = item.dataset.galleryAlt || item.querySelector('img')?.alt || 'Просмотр изображения';
    resetZoom();
    updateGalleryNavigation();
  };

  const openViewer = (src, alt, item) => {
    if (item) showGalleryItem(item);
    else {
      currentGalleryItem = null;
      viewer.src = src;
      viewer.alt = alt || 'Просмотр изображения';
      resetZoom();
      updateGalleryNavigation();
    }
    previousPageState = {
      themeColor: themeColorMeta?.content || '',
      htmlBackground: document.documentElement.style.backgroundColor,
      bodyBackground: document.body.style.backgroundColor,
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow
    };
    document.body.classList.add('gallery-viewer-open');
    themeColorMeta?.setAttribute('content', '#000000');
    overlay.classList.add('open');
    document.documentElement.style.backgroundColor = '#000';
    document.body.style.backgroundColor = '#000';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    updateViewerHeight();
  };

  const closeViewer = () => {
    overlay.classList.remove('open', 'zoomed', 'dragging');
    document.body.classList.remove('gallery-viewer-open');
    resetZoom();
    viewer.src = '';
    currentGalleryItem = null;
    updateGalleryNavigation();
    overlay.style.removeProperty('--lightbox-height');
    if (previousPageState) {
      document.documentElement.style.overflow = previousPageState.htmlOverflow;
      document.body.style.overflow = previousPageState.bodyOverflow;
      document.documentElement.style.backgroundColor = previousPageState.htmlBackground;
      document.body.style.backgroundColor = previousPageState.bodyBackground;
      if (themeColorMeta && previousPageState.themeColor) {
        themeColorMeta.setAttribute('content', previousPageState.themeColor);
      }
    }
    previousPageState = null;
    activePointers.clear();
    dragPointerId = null;
    pinchStartDistance = 0;
    dragging = false;
  };

  const lockConsentScroll = () => {
    if (consentScrollState) return;
    consentScrollState = {
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyLeft: document.body.style.left,
      bodyRight: document.body.style.right,
      bodyWidth: document.body.style.width
    };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${consentScrollState.scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  };

  const unlockConsentScroll = () => {
    if (!consentScrollState) return;
    const previousState = consentScrollState;
    document.documentElement.style.overflow = previousState.htmlOverflow;
    document.body.style.overflow = previousState.bodyOverflow;
    document.body.style.position = previousState.bodyPosition;
    document.body.style.top = previousState.bodyTop;
    document.body.style.left = previousState.bodyLeft;
    document.body.style.right = previousState.bodyRight;
    document.body.style.width = previousState.bodyWidth;
    consentScrollState = null;
    window.scrollTo(previousState.scrollX, previousState.scrollY);
  };

  const navigateGallery = direction => {
    const items = getVisibleGalleryItems();
    if (items.length < 2) return;
    const currentIndex = items.indexOf(currentGalleryItem);
    const nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : items.length - 1)
      : (currentIndex + direction + items.length) % items.length;
    showGalleryItem(items[nextIndex]);
  };

  window.addEventListener('resize', updateViewerHeight);
  window.visualViewport?.addEventListener('resize', updateViewerHeight);

  const zoomAt = (nextZoom, clientX, clientY) => {
    const oldZoom = zoom;
    nextZoom = clamp(nextZoom, minZoom, maxZoom);
    if (nextZoom === oldZoom) return;
    const localX = (clientX - window.innerWidth / 2 - panX) / oldZoom;
    const localY = (clientY - window.innerHeight / 2 - panY) / oldZoom;
    panX = clientX - window.innerWidth / 2 - localX * nextZoom;
    panY = clientY - window.innerHeight / 2 - localY * nextZoom;
    zoom = nextZoom;
    if (zoom <= 1.001) { zoom = 1; panX = 0; panY = 0; }
    render();
  };

  const revealSpoiler = (item, event) => {
    const rect = item.getBoundingClientRect();
    const hasPoint = event && (event.clientX || event.clientY);
    const x = hasPoint ? event.clientX - rect.left : rect.width / 2;
    const y = hasPoint ? event.clientY - rect.top : rect.height / 2;
    item.classList.add('is-revealing', 'is-revealed');
    setTimeout(() => item.classList.remove('is-revealing'), 900);
    spoilerFx.reveal(item, x, y);
    setTimeout(() => item.querySelector('.gallery-spoiler-label')?.remove(), 700);
    item.setAttribute('aria-expanded', 'true');
    item.setAttribute('aria-label', `Открыть: ${item.dataset.galleryAlt}`);
    const image = item.querySelector('img');
    if (image) image.alt = item.dataset.galleryAlt;
  };

  [galleryGrid].filter(Boolean).forEach(grid => {
    grid.addEventListener('click', event => {
      const item = event.target.closest('.gallery-item');
      if (!item || !grid.contains(item)) return;
      if (performance.now() < suppressGalleryClickUntil) return;
      if (item.classList.contains('is-spoiler') && !item.classList.contains('is-revealed')) {
        revealSpoiler(item, event);
        return;
      }
      openViewer(item.dataset.gallerySrc || item.querySelector('img')?.src, item.dataset.galleryAlt || item.querySelector('img')?.alt, item);
    });

    grid.addEventListener('contextmenu', event => {
      event.preventDefault();
      suppressGalleryClickUntil = performance.now() + 1500;
    });

    grid.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      window.clearTimeout(galleryLongPressTimer);
      galleryLongPressTimer = window.setTimeout(() => {
        suppressGalleryClickUntil = performance.now() + 1500;
      }, 500);
    });

    grid.addEventListener('pointerup', () => {
      window.clearTimeout(galleryLongPressTimer);
    });
    grid.addEventListener('pointercancel', () => {
      window.clearTimeout(galleryLongPressTimer);
    });
    grid.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') {
        window.clearTimeout(galleryLongPressTimer);
      }
    });
  });

  closeBtn.addEventListener('click', closeViewer);
  previousBtn?.addEventListener('click', () => navigateGallery(-1));
  nextBtn?.addEventListener('click', () => navigateGallery(1));
  overlay.addEventListener('click', e => { if (e.target === overlay) closeViewer(); });

  viewer.addEventListener('click', e => {
    e.stopPropagation();
    if (performance.now() < suppressClickUntil) return;
    if (zoom > 1.01) resetZoom();
    else zoomAt(2, e.clientX, e.clientY);
  });

  overlay.addEventListener('wheel', e => {
    if (!overlay.classList.contains('open')) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 1.2 : 1 / 1.2;
    zoomAt(zoom * step, e.clientX, e.clientY);
  }, { passive: false });

  viewer.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    try { viewer.setPointerCapture(e.pointerId); } catch {}

    const touches = [...activePointers.values()].filter(pointer => pointer.type === 'touch');
    if (touches.length >= 2) {
      const [first, second] = touches;
      pinchStartDistance = Math.hypot(second.x - first.x, second.y - first.y);
      pinchStartZoom = zoom;
      dragging = false;
      dragPointerId = null;
      overlay.classList.remove('dragging');
      e.preventDefault();
    } else if (zoom > 1.01) {
      dragging = true;
      dragPointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      overlay.classList.add('dragging');
      e.preventDefault();
    }
  });

  viewer.addEventListener('pointermove', e => {
    const pointer = activePointers.get(e.pointerId);
    if (!pointer) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;

    const touches = [...activePointers.values()].filter(activePointer => activePointer.type === 'touch');
    if (touches.length >= 2 && pinchStartDistance > 0) {
      const [first, second] = touches;
      const distance = Math.hypot(second.x - first.x, second.y - first.y);
      const centerX = (first.x + second.x) / 2;
      const centerY = (first.y + second.y) / 2;
      zoomAt(pinchStartZoom * distance / pinchStartDistance, centerX, centerY);
      suppressClickUntil = performance.now() + 400;
      e.preventDefault();
      return;
    }

    if (!dragging || dragPointerId !== e.pointerId) return;
    const deltaX = e.clientX - lastX;
    const deltaY = e.clientY - lastY;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      suppressClickUntil = performance.now() + 400;
    }
    panX += deltaX;
    panY += deltaY;
    lastX = e.clientX;
    lastY = e.clientY;
    render();
    e.preventDefault();
  });

  const stopPointer = e => {
    activePointers.delete(e.pointerId);
    if (dragPointerId === e.pointerId) {
      dragging = false;
      dragPointerId = null;
    }
    if (pinchStartDistance > 0) {
      pinchStartDistance = 0;
      suppressClickUntil = performance.now() + 400;
      const remainingTouch = [...activePointers.entries()].find(([, pointer]) => pointer.type === 'touch');
      if (remainingTouch && zoom > 1.01) {
        dragPointerId = remainingTouch[0];
        dragging = true;
        lastX = remainingTouch[1].x;
        lastY = remainingTouch[1].y;
      }
    }
    overlay.classList.toggle('dragging', dragging);
  };
  viewer.addEventListener('pointerup', stopPointer);
  viewer.addEventListener('pointercancel', stopPointer);
  viewer.addEventListener('load', render);
  document.addEventListener('keydown', e => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigateGallery(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateGallery(1);
    }
  });
})();