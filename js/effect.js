(() => {
// ───────── настройки ─────────
  const PHRASES = ["R1VERYa4Fvckcvnt"];
  const GLYPHS  = "▓▒░#@$%&§¤ΞЖ฿Ƨ∆≈ΩЯ✕ʘ◬¥£€ØÆ";
  const HOLD_MS = [4500, 6500]; // сколько текст стоит спокойно (было 2000–3200)
  const OUT_MS  = 750;         // распад (было 750)
  const IN_MS   = 1600;         // сборка текста (было 850)
  const FPS     = 24;           // частота кадров эффекта (было 24)

  // ───────── утилиты ─────────
  const glitchBox = document.getElementById('glitch');
  const la = document.getElementById('la');
  const lb = document.getElementById('lb');
  const lc = document.getElementById('lc');
  if (!glitchBox || !la || !lb || !lc) return;

  const r  = (a, b) => a + Math.random() * (b - a);
  const ri = n => Math.floor(Math.random() * n);
  const esc = c => c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c;
  const glyph = () => GLYPHS[ri(GLYPHS.length)];

  // строка → HTML: часть букв подменяется символами, часть дёргается по Y и наклоняется
  function build(str, k) {
    let out = '';
    for (const ch of str) {
      if (ch === ' ') { out += ' '; continue; }
      let c = ch;
      if (Math.random() < k * 0.3) c = glyph();
      if (k > 0.05 && Math.random() < k * 0.4) {
        out += `<i style="transform:translate(${r(-4, 4) * k}px,${r(-9, 9) * k}px) skewX(${r(-35, 35) * k}deg)">${esc(c)}</i>`;
      } else {
        out += esc(c);
      }
    }
    return out;
  }

  // случайная «полоса» среза текста — сдвинутые куски, как в датамошинге
  function band() {
    if (Math.random() < 0.5) {
      const t = r(0, 60), b = r(0, 100 - t - 15);
      return `inset(${t}% 0 ${b}% 0)`;
    }
    const l = r(0, 70), rt = r(0, 100 - l - 10);
    return `inset(0 ${rt}% 0 ${l}%)`;
  }

  // ───────── машина состояний ─────────
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, shown = PHRASES[0], target = PHRASES[0];
  let phase = 'hold', t0 = performance.now(), holdMs = r(...HOLD_MS), last = 0;

  glitchBox.addEventListener('click', () => {
    if (phase === 'hold' && !reduce) {
      phase = 'out';
      t0 = performance.now();
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 1000 / FPS) return;
    last = now;
    const dt = now - t0;
    let k = 0, str = shown;

    if (phase === 'hold') {
      k = Math.random() < 0.05 ? 0.4 : 0.05; // редкие микро-сбои
      if (dt > holdMs) { phase = 'out'; t0 = now; }
    } else if (phase === 'out') {
      k = 0.35 + 0.65 * Math.min(dt / OUT_MS, 1);
      if (dt > OUT_MS) {
        phase = 'in';
        t0 = now;
        idx = (idx + 1) % PHRASES.length;
        target = PHRASES[idx];
      }
    } else { // in: текст собирается слева направо
      const p = Math.min(dt / IN_MS, 1);
      const reveal = Math.floor(p * target.length);
      str = [...target].map((c, i) => (c === ' ' || i < reveal) ? c : glyph()).join('');
      k = 1 - p * 0.85;
      if (dt > IN_MS) {
        phase = 'hold';
        shown = target;
        t0 = now;
        holdMs = r(...HOLD_MS);
        str = shown;
        k = 0.05;
      }
    }

    // основной слой
    la.innerHTML = build(str, k);
    la.style.transform = `translateX(${r(-1, 1) * k * 10}px) skewX(${r(-1, 1) * k * 6}deg)`;

    if (k > 0.2) {
      // слой-«срез»: кусок текста уезжает в сторону
      lb.style.opacity = 1;
      lb.innerHTML = build(str, k * 0.6);
      lb.style.clipPath = band();
      lb.style.transform = `translate(${r(-1, 1) * (6 + k * 60)}px,${r(-1, 1) * k * 8}px)`;

      // слой-«дубль»: та же строка со смещением — даёт двоение букв
      lc.style.opacity = 1;
      lc.innerHTML = build(str, k * 0.25);
      lc.style.clipPath = Math.random() < 0.6 ? band() : 'none';
      lc.style.transform = `translateX(${(Math.random() < 0.5 ? -1 : 1) * r(12, 30) * k}px)`;
    } else {
      lb.style.opacity = 0;
      lc.style.opacity = 0;
    }

    glitchBox.setAttribute('aria-label', shown);
  }

  // старт
  la.textContent = shown;
  glitchBox.setAttribute('aria-label', shown);
  if (reduce) return;
  requestAnimationFrame(frame);
})();