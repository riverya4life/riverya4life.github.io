(() => {
  const getCurrentDate = () => (window.SiteDebug ? window.SiteDebug.getNow() : new Date());

  // 10 декабря — 29 декабря: кнопка видна с таймером до 30 декабря (заблокирована)
  const isCountdownPeriod = (date = getCurrentDate()) => {
    const month = date.getMonth(); // 11 = Декабрь
    const day = date.getDate();
    return month === 11 && day >= 10 && day < 30;
  };

  // 30 декабря — 10 января: таймер истёк, кнопка активна, файлы доступны в "Новый год"
  const isActivePeriod = (date = getCurrentDate()) => {
    const month = date.getMonth(); // 0 = Январь, 11 = Декабрь
    const day = date.getDate();
    return (month === 11 && day >= 30) || (month === 0 && day <= 10);
  };

  // Период после 10 января (с 11 января по 30 ноября): новогодние файлы идут в общий пул
  const isPostNewYearPeriod = (date = getCurrentDate()) => {
    const month = date.getMonth();
    const day = date.getDate();
    return (month === 0 && day > 10) || (month >= 1 && month <= 10);
  };

  // Определяет, куда сортировать файл с тегом new-year:
  // 'new-year' — до 30 дек (скрыт из общего пула) и с 30 дек по 10 янв (вкладка Новый год)
  // null       — с 11 янв по 30 ноя (сортировать как обычный файл по базовому тегу)
  const resolveCategoryOverride = (filename, date = getCurrentDate()) => {
    if (!/new[-_]?year/i.test(filename)) return null;
    if (isPostNewYearPeriod(date)) return null;
    return 'new-year';
  };

  const formatNumber = num => String(num).padStart(2, '0');

  const init = ({ onStateChange } = {}) => {
    const nyFilterBtn = document.getElementById('ny-filter-btn');
    const nyTimerEl = document.getElementById('ny-timer');
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    let wasActive = null;

    const updateCountdown = (now = getCurrentDate()) => {
      if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

      // Целевая дата: 30 декабря 00:00:00 текущего года
      const targetDate = new Date(now.getFullYear(), 11, 30, 0, 0, 0).getTime();
      const distance = targetDate - now.getTime();

      if (distance <= 0) {
        daysEl.innerText = '00';
        hoursEl.innerText = '00';
        minutesEl.innerText = '00';
        secondsEl.innerText = '00';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.innerText = formatNumber(days);
      hoursEl.innerText = formatNumber(hours);
      minutesEl.innerText = formatNumber(minutes);
      secondsEl.innerText = formatNumber(seconds);
    };

    const sync = (forceNotify = false) => {
      const now = getCurrentDate();
      const countdownPeriod = isCountdownPeriod(now);
      const activePeriod = isActivePeriod(now);
      const isVisible = countdownPeriod || activePeriod;

      if (nyFilterBtn) {
        nyFilterBtn.hidden = !isVisible;
        nyFilterBtn.disabled = !activePeriod;
        nyFilterBtn.setAttribute('aria-disabled', String(!activePeriod));
      }

      if (nyTimerEl) {
        nyTimerEl.hidden = !countdownPeriod;
      }

      if (countdownPeriod) {
        updateCountdown(now);
      }

      if (wasActive !== activePeriod || forceNotify) {
        wasActive = activePeriod;
        onStateChange?.({ activePeriod, countdownPeriod, now });
      }
    };

    sync(true);
    const timerId = window.setInterval(() => sync(false), 1000);

    return {
      sync,
      destroy: () => window.clearInterval(timerId)
    };
  };

  window.NewYearSystem = {
    isCountdownPeriod,
    isActivePeriod,
    isPostNewYearPeriod,
    resolveCategoryOverride,
    init
  };
})();