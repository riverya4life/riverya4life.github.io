(() => {
  const overlay = document.getElementById('gallery-lightbox');
  const viewer = document.getElementById('gallery-lightbox-image');
  const closeBtn = overlay?.querySelector('.gallery-close');
  if (!overlay || !viewer || !closeBtn) return;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let previousPageState = null;

  const GITHUB_GALLERY = {
    owner: 'riverya4life',
    repo: 'riverya4life.github.io',
    branch: 'main',
    folder: 'assets'
  };
  const galleryGrid = document.getElementById('github-gallery-grid');
  const galleryImageExtensions = /\.(avif|gif|jpe?g|png|webp|bmp)$/i;
  const galleryStatus = document.createElement('div');
  galleryStatus.className = 'gallery-source-status';
  galleryStatus.setAttribute('role', 'status');

  const isGitHubGalleryConfigured = () =>
    GITHUB_GALLERY.owner !== 'YOUR_GITHUB_USERNAME' &&
    GITHUB_GALLERY.repo !== 'YOUR_REPOSITORY' &&
    Boolean(GITHUB_GALLERY.owner && GITHUB_GALLERY.repo && GITHUB_GALLERY.folder);

  const filenameToAlt = filename => filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const createGalleryCard = (imageUrl, filename) => {
    const alt = filenameToAlt(filename);
    const isSpoiler = /nsfw/i.test(filename);
    const button = document.createElement('button');
    button.className = `gallery-item${isSpoiler ? ' is-spoiler' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', isSpoiler ? 'Показать изображение со спойлером' : `Открыть: ${alt}`);
    button.dataset.galleryAlt = alt;
    if (isSpoiler) button.setAttribute('aria-expanded', 'false');
    button.dataset.gallerySrc = imageUrl;
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = isSpoiler ? 'Изображение со спойлером' : alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    button.appendChild(img);
    if (isSpoiler) {
      const label = document.createElement('span');
      label.className = 'gallery-spoiler-label';
      label.textContent = 'Спойлер 18+';
      label.setAttribute('aria-hidden', 'true');
      button.appendChild(label);
    }
    return button;
  };

  const loadGitHubGallery = async () => {
    if (!galleryGrid || !isGitHubGalleryConfigured()) return;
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
        .filter(entry => entry.type === 'file' && galleryImageExtensions.test(entry.name) && entry.download_url)
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
      if (!images.length) throw new Error('В выбранной папке нет поддерживаемых изображений.');
      galleryGrid.querySelectorAll('.gallery-item').forEach(card => card.remove());
      images.forEach(entry => galleryGrid.appendChild(createGalleryCard(entry.download_url, entry.name)));
      galleryStatus.remove();
    } catch (error) {
      console.warn('[GitHub Gallery]', error);
      galleryStatus.classList.add('error');
      galleryStatus.textContent = `Не удалось загрузить галерею: ${error.message} Показаны резервные изображения.`;
    }
  };
  loadGitHubGallery();

  let zoom = 1, panX = 0, panY = 0, dragging = false, lastX = 0, lastY = 0;
  let dragPointerId = null, pinchStartDistance = 0, pinchStartZoom = 1, suppressClickUntil = 0;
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

  const openViewer = (src, alt) => {
    viewer.src = src;
    viewer.alt = alt || 'Просмотр изображения';
    resetZoom();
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

  galleryGrid?.addEventListener('click', event => {
    const item = event.target.closest('.gallery-item');
    if (!item || !galleryGrid.contains(item)) return;
    if (item.classList.contains('is-spoiler') && !item.classList.contains('is-revealed')) {
      item.classList.add('is-revealed');
      item.setAttribute('aria-expanded', 'true');
      item.setAttribute('aria-label', `Открыть: ${item.dataset.galleryAlt}`);
      const image = item.querySelector('img');
      if (image) image.alt = item.dataset.galleryAlt;
      return;
    }
    openViewer(item.dataset.gallerySrc || item.querySelector('img')?.src, item.dataset.galleryAlt || item.querySelector('img')?.alt);
  });

  closeBtn.addEventListener('click', closeViewer);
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) closeViewer(); });
})();