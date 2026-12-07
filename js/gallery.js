(() => {
  const overlay = document.getElementById('gallery-lightbox');
  const viewer = document.getElementById('gallery-lightbox-image');
  const closeBtn = overlay?.querySelector('.gallery-close');
  if (!overlay || !viewer || !closeBtn) return;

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
  const minZoom = 1, maxZoom = 4;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const render = () => {
    viewer.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
    overlay.classList.toggle('zoomed', zoom > 1.01);
  };

  const resetZoom = () => { zoom = 1; panX = 0; panY = 0; render(); };

  const openViewer = (src, alt) => {
    viewer.src = src;
    viewer.alt = alt || 'Просмотр изображения';
    resetZoom();
    overlay.classList.add('open');

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.backgroundColor = '#000';
    document.body.style.backgroundColor = '#000';
  };

  const closeViewer = () => {
    overlay.classList.remove('open', 'zoomed', 'dragging');
    resetZoom();
    viewer.src = '';

    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.documentElement.style.backgroundColor = '';
    document.body.style.backgroundColor = '';

    dragging = false;
  };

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
    if (zoom > 1.01) resetZoom();
    else zoomAt(2, e.clientX, e.clientY);
  });

  overlay.addEventListener('wheel', e => {
    if (!overlay.classList.contains('open')) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAt(zoom * step, e.clientX, e.clientY);
  }, { passive: false });

  viewer.addEventListener('pointerdown', e => {
    if (zoom <= 1.01 || e.button !== 0) return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    viewer.setPointerCapture?.(e.pointerId); overlay.classList.add('dragging'); e.preventDefault();
  });

  viewer.addEventListener('pointermove', e => {
    if (!dragging) return;
    panX += e.clientX - lastX; panY += e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY; render();
  });

  const stopDrag = () => { dragging = false; overlay.classList.remove('dragging'); };
  viewer.addEventListener('pointerup', stopDrag);
  viewer.addEventListener('pointercancel', stopDrag);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) closeViewer(); });
})();