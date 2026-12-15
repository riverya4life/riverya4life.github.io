(() => {
  const translations = {
    en: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Subscribe",
      bio: "Digital content creator",
      tab_links: "Links",
      tab_projects: "Projects",
      tab_gallery: "Gallery / Content",
      content_new_year: "New Year ❄️",
      content_ny_locked: "Available from December 30 to January 10",
      content_sfw: "SFW",
      content_nsfw: "NSFW",
      content_memes: "Memes",
      content_empty: "No images in this category yet.",
      tab_about: "About me",
      gallery_hint: "Click an image to zoom · Mouse wheel — zoom · Esc — close",
      gallery_hint_mobile: "Swipe — pan · Tap — zoom · Tap outside — close",
      splash_prefix: "Click to ",
      splash_action: "enter",

      link_github_title: "GitHub Profile",
      link_github_desc: "Source code and repositories",
      link_discord_title: "Discord Community",
      link_discord_desc: "Join the server",
      link_telegram_title: "Telegram Channel",
      link_telegram_desc: "News and updates",

      project_lunaris_desc: "GTA: SAMP script that adds new features and makes your gameplay more convenient.",
      project_fistashkin_desc: "Discord bot with economy, lite-moderation, and entertainment features.",
      project_waveform_desc: "Oscillogram of PC system audio (WASAPI loopback) in a modern dark-themed interface.",

      about_heading_work: "Development",
      about_heading_music: "Music",
      about_heading_creative: "Creative work",
      about_heading_attitude: "Perspective",
      about_p1: "I’m interested in developing, moderating, and creating interesting projects for communities.",
      about_p2: "In my free time I study new languages, such as C++, JavaScript, and Lua.",
      about_p3: "I’m working on FistashkinBot for Discord, and I also write scripts for GTA: SAMP.",
      about_p4: "Fun fact: I’m a verified bot developer on Discord and a reverse engineer (I use IDA Pro).",
      about_p5: "I listen to Sewerslvt (now Cynthoni), TOKYOPILL, femtanyl, sink saiko, yakui the maid, usedcvnt, harmful logic, Machine Girl, Rory in early 20s, goreshit, and similar artists.",
      about_p6: "Alongside programming and learning, I create scenes in Koikatsu and make content for TikTok and Instagram.",
      about_p7: "Don’t judge people for what they listen to, who they listen to, or for getting a genre wrong — Sewerslvt/Cynthoni fans will understand.",

      meta_description: "Python and Lua developer. Projects, links, socials, and gallery of riverya4life.",
      og_image_alt: "riverya4life avatar",
      aria_language: "Language",
      aria_share: "Share",
      gallery_filter_label: "Content categories",
      gallery_open_image: "Open gallery image",
      gallery_open: "Open: {alt}",
      gallery_fb_alt_1: "Circuit board",
      gallery_fb_alt_2: "Developer workspace",
      gallery_fb_alt_3: "Code on a screen",
      gallery_fb_alt_4: "Programming",
      gallery_fb_alt_5: "Code and editor",
      gallery_fb_alt_6: "Project development",
      spoiler_label: "Spoiler 18+",
      spoiler_hint: "Click to open",
      spoiler_show: "Show spoiler image",
      spoiler_image_alt: "Spoiler image",
      gallery_loading: "Loading images from GitHub…",
      gallery_err_404: "Repository or folder not found.",
      gallery_err_api: "GitHub API: {status}",
      gallery_err_not_folder: "The specified path must point to a folder.",
      gallery_err_no_images: "The selected folder has no supported images.",
      gallery_load_failed: "Failed to load the gallery: {error} Showing fallback images.",
      lightbox_image: "Image viewer",
      lightbox_close: "Close gallery",
      lightbox_prev: "Previous image",
      lightbox_next: "Next image",
      discord_widget_label: "Open Discord server",
      discord_widget_alt: "riverya4life Discord widget",
      music_player_label: "Music player",
      music_loading: "Loading...",
      music_prev: "Previous track",
      music_next: "Next track",
      music_play: "Play",
      music_pause: "Pause",
      music_seek: "Track position",
      music_repeat: "Repeat track",
      music_playlist: "Track list",
      music_playlist_close: "Collapse track list",
      consent_title: "Age warning",
      consent_text: "This tab contains age-restricted material, including nudity and explicit scenes of a sexual nature. By entering this tab, my friend, you consent to viewing explicit material.",
      consent_accept: "Yes — Let's go :)",
      consent_decline: "No — I'm scared"
    },
    ru: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Подписаться",
      bio: "Автор цифрового контента",
      tab_links: "Ссылки",
      tab_projects: "Проекты",
      tab_gallery: "Галерея / Контент",
      content_new_year: "Новый год ❄️",
      content_ny_locked: "Доступно с 30 декабря по 10 января",
      content_sfw: "SFW",
      content_nsfw: "NSFW",
      content_memes: "Мемы",
      content_empty: "В этой категории пока нет изображений.",
      tab_about: "Обо мне",
      gallery_hint: "Клик по изображению — увеличить · Колесо мыши — масштаб · Esc — закрыть",
      gallery_hint_mobile: "Свайп — перемещение · Тап — масштаб · Тап вне фото — закрыть",
      splash_prefix: "Нажмите, чтобы ",
      splash_action: "войти",

      link_github_title: "GitHub-профиль",
      link_github_desc: "Исходный код и репозитории",
      link_discord_title: "Discord-сообщество",
      link_discord_desc: "Присоединяйтесь к серверу",
      link_telegram_title: "Telegram-канал",
      link_telegram_desc: "Новости и обновления",

      project_lunaris_desc: "Скрипт для GTA: SAMP, который добавляет новые функции и делает игру удобнее.",
      project_fistashkin_desc: "Discord-бот с экономикой, lite-модерацией и развлекательными функциями.",
      project_waveform_desc: "Осциллограмма системного звука ПК (WASAPI loopback) в современном тёмном интерфейсе.",

      about_heading_work: "Разработка",
      about_heading_music: "Музыка",
      about_heading_creative: "Творчество",
      about_heading_attitude: "Отношение",
      about_p1: "Мне интересно разрабатывать, модерировать и создавать интересные проекты для сообществ.",
      about_p2: "В свободное время изучаю новые языки, такие как C++, JavaScript и Lua.",
      about_p3: "Работаю над FistashkinBot для Discord, а также пишу скрипты для GTA: SAMP.",
      about_p4: "Факт обо мне: я верифицированный разработчик ботов в Discord и реверс-инженер (использую IDA Pro).",
      about_p5: "Слушаю Sewerslvt (ныне Cynthoni), TOKYOPILL, femtanyl, sink saiko, yakui the maid, usedcvnt, harmful logic, Machine Girl, Rory in early 20s, goreshit и похожих исполнителей.",
      about_p6: "Помимо программирования и его изучения, создаю сценки в Koikatsu и делаю контент для TikTok и Instagram.",
      about_p7: "Не стоит осуждать людей за то, что они слушают, кого они слушают или за неточное определение жанра — фанаты Sewerslvt/Cynthoni поймут.",

      meta_description: "Python- и Lua-разработчик. Проекты, ссылки, соцсети и галерея riverya4life.",
      og_image_alt: "Аватар riverya4life",
      aria_language: "Язык",
      aria_share: "Поделиться",
      gallery_filter_label: "Категории контента",
      gallery_open_image: "Открыть изображение галереи",
      gallery_open: "Открыть: {alt}",
      gallery_fb_alt_1: "Электронная плата",
      gallery_fb_alt_2: "Рабочее место разработчика",
      gallery_fb_alt_3: "Код на экране",
      gallery_fb_alt_4: "Программирование",
      gallery_fb_alt_5: "Код и редактор",
      gallery_fb_alt_6: "Разработка проекта",
      spoiler_label: "Спойлер 18+",
      spoiler_hint: "Нажмите, чтобы открыть",
      spoiler_show: "Показать изображение со спойлером",
      spoiler_image_alt: "Изображение со спойлером",
      gallery_loading: "Загружаю изображения из GitHub…",
      gallery_err_404: "Репозиторий или папка не найдены.",
      gallery_err_api: "GitHub API: {status}",
      gallery_err_not_folder: "Указанный путь должен вести к папке.",
      gallery_err_no_images: "В выбранной папке нет поддерживаемых изображений.",
      gallery_load_failed: "Не удалось загрузить галерею: {error} Показаны резервные изображения.",
      lightbox_image: "Просмотр изображения",
      lightbox_close: "Закрыть галерею",
      lightbox_prev: "Предыдущее изображение",
      lightbox_next: "Следующее изображение",
      discord_widget_label: "Открыть Discord-сервер",
      discord_widget_alt: "Discord-виджет riverya4life",
      music_player_label: "Музыкальный плеер",
      music_loading: "Загрузка...",
      music_prev: "Предыдущий трек",
      music_next: "Следующий трек",
      music_play: "Воспроизвести",
      music_pause: "Пауза",
      music_seek: "Позиция трека",
      music_repeat: "Повтор трека",
      music_playlist: "Список треков",
      music_playlist_close: "Свернуть список треков",
      consent_title: "Возрастное предупреждение",
      consent_text: "Данная вкладка содержит материалы с возрастными ограничениями, включая обнажённые части тела и откровенные сцены сексуального характера. Заходя на вкладку, ты, друг мой, даёшь согласие на просмотр материалов откровенного характера.",
      consent_accept: "Да — Давай :)",
      consent_decline: "Нет — Мне страшно"
    },
    uk: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Підписатися",
      bio: "Автор цифрового контенту",
      tab_links: "Посилання",
      tab_projects: "Проєкти",
      tab_gallery: "Галерея / Контент",
      content_new_year: "Новий рік ❄️",
      content_ny_locked: "Доступно з 30 грудня по 10 січня",
      content_sfw: "SFW",
      content_nsfw: "NSFW",
      content_memes: "Меми",
      content_empty: "У цій категорії поки немає зображень.",
      tab_about: "Про мене",
      gallery_hint: "Натисніть на зображення, щоб збільшити · Колесо миші — масштаб · Esc — закрити",
      gallery_hint_mobile: "Свайп — переміщення · Тап — масштаб · Тап поза фото — закрити",
      splash_prefix: "Натисніть, щоб ",
      splash_action: "увійти",

      link_github_title: "GitHub-профіль",
      link_github_desc: "Вихідний код та репозиторії",
      link_discord_title: "Discord-спільнота",
      link_discord_desc: "Приєднуйтесь до сервера",
      link_telegram_title: "Telegram-канал",
      link_telegram_desc: "Новини та оновлення",

      project_lunaris_desc: "Скрипт для GTA: SAMP, який додає нові функції та робить гру зручнішою.",
      project_fistashkin_desc: "Discord-бот з економікою, lite-модерацією та розважальними функціями.",
      project_waveform_desc: "Осцилограма системного звуку ПК (WASAPI loopback) у сучасному темному інтерфейсі.",

      about_heading_work: "Розробка",
      about_heading_music: "Музика",
      about_heading_creative: "Творчість",
      about_heading_attitude: "Погляд",
      about_p1: "Мені цікаво розробляти, модерувати та створювати цікаві проєкти для спільнот.",
      about_p2: "У вільний час вивчаю нові мови, такі як C++, JavaScript та Lua.",
      about_p3: "Працюю над FistashkinBot для Discord, а також пишу скрипти для GTA: SAMP.",
      about_p4: "Цікавий факт: я верифікований розробник ботів у Discord і реверс-інженер (використовую IDA Pro).",
      about_p5: "Слухаю Sewerslvt (нині Cynthoni), TOKYOPILL, femtanyl, sink saiko, yakui the maid, usedcvnt, harmful logic, Machine Girl, Rory in early 20s, goreshit та схожих виконавців.",
      about_p6: "Окрім програмування та його вивчення, створюю сценки в Koikatsu і роблю контент для TikTok та Instagram.",
      about_p7: "Не варто засуджувати людей за те, що вони слухають і кого саме слухають, або за неточне визначення жанру — фанати Sewerslvt/Cynthoni зрозуміють.",

      meta_description: "Python- та Lua-розробник. Проєкти, посилання, соцмережі та галерея riverya4life.",
      og_image_alt: "Аватар riverya4life",
      aria_language: "Мова",
      aria_share: "Поділитися",
      gallery_filter_label: "Категорії контенту",
      gallery_open_image: "Відкрити зображення галереї",
      gallery_open: "Відкрити: {alt}",
      gallery_fb_alt_1: "Електронна плата",
      gallery_fb_alt_2: "Робоче місце розробника",
      gallery_fb_alt_3: "Код на екрані",
      gallery_fb_alt_4: "Програмування",
      gallery_fb_alt_5: "Код і редактор",
      gallery_fb_alt_6: "Розробка проєкту",
      spoiler_label: "Спойлер 18+",
      spoiler_hint: "Натисніть, щоб відкрити",
      spoiler_show: "Показати зображення зі спойлером",
      spoiler_image_alt: "Зображення зі спойлером",
      gallery_loading: "Завантажую зображення з GitHub…",
      gallery_err_404: "Репозиторій або папку не знайдено.",
      gallery_err_api: "GitHub API: {status}",
      gallery_err_not_folder: "Вказаний шлях має вести до папки.",
      gallery_err_no_images: "У вибраній папці немає підтримуваних зображень.",
      gallery_load_failed: "Не вдалося завантажити галерею: {error} Показано резервні зображення.",
      lightbox_image: "Перегляд зображення",
      lightbox_close: "Закрити галерею",
      lightbox_prev: "Попереднє зображення",
      lightbox_next: "Наступне зображення",
      discord_widget_label: "Відкрити Discord-сервер",
      discord_widget_alt: "Discord-віджет riverya4life",
      music_player_label: "Музичний плеєр",
      music_loading: "Завантаження...",
      music_prev: "Попередній трек",
      music_next: "Наступний трек",
      music_play: "Відтворити",
      music_pause: "Пауза",
      music_seek: "Позиція треку",
      music_repeat: "Повтор треку",
      music_playlist: "Список треків",
      music_playlist_close: "Згорнути список треків",
      consent_title: "Вікове попередження",
      consent_text: "Ця вкладка містить матеріали з віковими обмеженнями, включно з оголеними частинами тіла та відвертими сценами сексуального характеру. Заходячи на вкладку, ти, друже мій, даєш згоду на перегляд матеріалів відвертого характеру.",
      consent_accept: "Так — Давай :)",
      consent_decline: "Ні — Мені страшно"
    }
  };

  const languages = {
    en: { name: "English", code: "EN" },
    ru: { name: "Русский", code: "RU" },
    uk: { name: "Українська", code: "UK" },
  };

  const DEFAULT_LANG = "ru";
  const I18N_FADE_MS = 200;

  function detectLanguage() {
    const saved = localStorage.getItem("siteLanguage");
    if (saved && translations[saved]) return saved;
    const nav = (navigator.language || "").slice(0, 2).toLowerCase();
    return translations[nav] ? nav : DEFAULT_LANG;
  }

  function renderSplashText(lang) {
    const pack = translations[lang];
    const splashText = document.getElementById("splash-text");
    if (!pack || !splashText) return;
    splashText.innerHTML = `${pack.splash_prefix}<span>${pack.splash_action}</span>`;
    const splash = document.getElementById("splash");
    if (splash) splash.setAttribute("aria-label", `${pack.splash_prefix}${pack.splash_action}`.trim());
  }

  function translatePage(lang) {
    const pack = translations[lang];
    if (!pack) return;
    renderSplashText(lang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (!(key in pack)) return;
      if (el.classList.contains("riverya4life-logo")) {
        el.innerHTML = `<span class="logo-tech">RIVERYA4</span><span class="logo-serif">fvckcvnt</span>`;
        return;
      }
      el.textContent = pack[key];
    });

    document.title = pack.meta_title;

    document.querySelector('meta[property="og:title"]')?.setAttribute("content", pack.meta_title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", pack.meta_title);

    [
      ['meta[name="description"]', pack.meta_description],
      ['meta[property="og:description"]', pack.meta_description],
      ['meta[name="twitter:description"]', pack.meta_description],
      ['meta[property="og:image:alt"]', pack.og_image_alt],
    ].forEach(([selector, value]) => {
      if (value) document.querySelector(selector)?.setAttribute("content", value);
    });

    document.querySelectorAll("[data-i18n-attrs]").forEach((el) => {
      el.dataset.i18nAttrs.split(",").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (attr && key && key in pack) el.setAttribute(attr, pack[key]);
      });
    });

    document.dispatchEvent(new CustomEvent("i18n:change", { detail: { lang } }));
  }

  function translatePageAnimated(lang, afterUpdate) {
    const els = [...document.querySelectorAll("[data-i18n], #lang-current")];
    const apply = () => { translatePage(lang); afterUpdate?.(); };
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!els.length || reduce || !els[0].animate) return apply();

    const out = els.map((el) =>
      el.animate(
        [
          { opacity: 1, filter: "blur(0px)" },
          { opacity: 0, filter: "blur(4px)" },
        ],
        { duration: I18N_FADE_MS, easing: "ease-in", fill: "forwards" })
    );

    setTimeout(() => {
      apply();
      out.forEach((a) => a.cancel());
      els.forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, filter: "blur(4px)" },
            { opacity: 1, filter: "blur(0px)" },
          ],
          { duration: 320, delay: Math.min(i * 12, 180), easing: "ease-out", fill: "backwards" }
        )
      );
    }, I18N_FADE_MS);
  }

  function setLanguage(lang, { animate = true } = {}) {
    if (!translations[lang]) return;
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    localStorage.setItem("siteLanguage", lang);

    const after = () => updateLanguageSwitcher(lang);
    animate ? translatePageAnimated(lang, after) : (translatePage(lang), after());
  }

  function updateLanguageSwitcher(lang) {
    const cur = document.getElementById("lang-current");
    if (cur) cur.textContent = languages[lang].code;

    document.querySelectorAll(".lang-option").forEach((opt) => {
      const active = opt.dataset.lang === lang;
      opt.classList.toggle("active", active);
      opt.setAttribute("aria-checked", String(active));
    });
  }

  function toggleLangMenu(forceOpen) {
    const wrap = document.getElementById("lang-switcher");
    const btn = document.getElementById("lang-button");
    if (!wrap || !btn) return;
    const open = typeof forceOpen === "boolean" ? forceOpen : !wrap.classList.contains("open");
    wrap.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function initLanguageSwitcher() {
    const wrap = document.getElementById("lang-switcher");
    const btn = document.getElementById("lang-button");
    const menu = document.getElementById("lang-menu");
    if (!wrap || !btn || !menu) return;

    menu.innerHTML = "";
    Object.entries(languages).forEach(([key, data]) => {
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "lang-option";
      opt.dataset.lang = key;
      opt.setAttribute("role", "menuitemradio");
      opt.innerHTML = `<span class="lang-code">${data.code}</span><span>${data.name}</span>`;
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleLangMenu(false);
        if (key === document.documentElement.dataset.lang) return;
        setLanguage(key);
      });
      menu.appendChild(opt);
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLangMenu();
    });
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) toggleLangMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") toggleLangMenu(false);
    });
  }

  function t(key, vars) {
    const lang = document.documentElement.dataset.lang || DEFAULT_LANG;
    let str = translations[lang]?.[key] ?? translations[DEFAULT_LANG]?.[key] ?? key;
    if (vars) str = str.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? vars[name] : m));
    return str;
  }
  window.i18n = {
    t,
    get lang() { return document.documentElement.dataset.lang || DEFAULT_LANG; },
  };

  initLanguageSwitcher();
  setLanguage(detectLanguage(), { animate: false });
})();