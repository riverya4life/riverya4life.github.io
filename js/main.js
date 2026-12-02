(() => {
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

  const splash = document.getElementById("splash");
  if (splash) {
    let entered = false;
    const enter = () => {
      if (entered) return;
      entered = true;
      splash.classList.add("hidden");
      document.body.classList.remove("splash-locked");
      setTimeout(() => splash.remove(), 700);
    };
    splash.addEventListener("click", enter);
    splash.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        enter();
      }
    });
  }

  
})();