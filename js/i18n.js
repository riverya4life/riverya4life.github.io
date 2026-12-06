(() => {
  const translations = {
    en: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Subscribe",
      bio: "Python & Lua Developer. I build Discord bots and GTA: SAMP scripts.",
      tab_links: "Links",
      tab_projects: "Projects",
      tab_gallery: "Gallery",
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

      about_p1: "I’m interested in developing, moderating and creating interesting projects for communities.",
      about_p2: "In my free time I study new languages, such as C++, JavaScript and Lua.",
      about_p3: "I’m working on FistashkinBot for Discord, and I also write scripts for GTA: SAMP.",
      about_p4: "Fun fact: I’m a verified bot developer on Discord and a reverse engineer (I use IDA Pro)."
    },
    ru: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Подписаться",
      bio: "Python и Lua разработчик. Создаю Discord-ботов и скрипты для GTA: SAMP.",
      tab_links: "Ссылки",
      tab_projects: "Проекты",
      tab_gallery: "Галерея",
      tab_about: "Обо мне",
      gallery_hint: "Клик по изображению — увеличить · Колесо мыши — масштаб · Esc — закрыть",
      gallery_hint_mobile: "Свайп — перемещение · Тап — масштаб · Тап вне фото — закрыть",
      splash_prefix: "Нажмите, чтобы ",
      splash_action: "войти",

      link_github_title: "GitHub Профиль",
      link_github_desc: "Исходный код и репозитории",
      link_discord_title: "Discord Сообщество",
      link_discord_desc: "Присоединяйтесь к серверу",
      link_telegram_title: "Telegram Канал",
      link_telegram_desc: "Новости и обновления",

      project_lunaris_desc: "Скрипт для GTA: SAMP, который добавляет новые функции и делает игру удобнее.",
      project_fistashkin_desc: "Discord-бот с экономикой, lite-модерацией и развлекательными функциями.",
      project_waveform_desc: "Осциллограмма системного звука ПК (WASAPI loopback) в современном тёмном интерфейсе.",

      about_p1: "Мне интересно разрабатывать, модерировать и создавать интересные проекты для сообществ.",
      about_p2: "В свободное время изучаю новые языки, такие как C++, JavaScript и Lua.",
      about_p3: "Работаю над FistashkinBot для Discord, а также пишу скрипты для GTA: SAMP.",
      about_p4: "Факт обо мне: я верифицированный разработчик ботов в Discord и реверс-инженер (использую IDA Pro)."
    },
    uk: {
      meta_title: "riverya4fvckcvnt",
      btn_subscribe: "Підписатися",
      bio: "Python та Lua розробник. Створюю Discord-ботів та скрипти для GTA: SAMP.",
      tab_links: "Посилання",
      tab_projects: "Проєкти",
      tab_gallery: "Галерея",
      tab_about: "Про мене",
      gallery_hint: "Натисніть на зображення, щоб збільшити · Колесо миші — масштаб · Esc — закрити",
      gallery_hint_mobile: "Свайп — переміщення · Тап — масштаб · Тап поза фото — закрити",
      splash_prefix: "Натисніть, щоб ",
      splash_action: "увійти",

      link_github_title: "GitHub Профіль",
      link_github_desc: "Вихідний код та репозиторії",
      link_discord_title: "Discord Спільнота",
      link_discord_desc: "Приєднуйтесь до сервера",
      link_telegram_title: "Telegram Канал",
      link_telegram_desc: "Новини та оновлення",

      project_lunaris_desc: "Скрипт для GTA: SAMP, який додає нові функції та робить гру зручнішою.",
      project_fistashkin_desc: "Discord-бот з економікою, lite-модерацією та розважальними функціями.",
      project_waveform_desc: "Осцилограма системного звуку ПК (WASAPI loopback) у сучасному темному інтерфейсі.",

      about_p1: "Мені цікаво розробляти, модерувати та створювати цікаві проєкти для спільнот.",
      about_p2: "У вільний час вивчаю нові мови, такі як C++, JavaScript та Lua.",
      about_p3: "Працюю над FistashkinBot для Discord, а також пишу скрипти для GTA: SAMP.",
      about_p4: "Цікавий факт: я верифікований розробник ботів у Discord і реверс-інженер (використовую IDA Pro)."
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
      if (key in pack) el.textContent = pack[key];
    });

    document.title = pack.meta_title;

    document.querySelector('meta[property="og:title"]')?.setAttribute("content", pack.meta_title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", pack.meta_title);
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

  initLanguageSwitcher();
  setLanguage(detectLanguage(), { animate: false });
})();