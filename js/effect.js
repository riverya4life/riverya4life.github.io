(function initAsyncMixerJvneGlitch() {
  const dispFine = document.getElementById('jvne-disp-fine');
  const turbFine = document.getElementById('jvne-turb-fine');
  const dispWave = document.getElementById('jvne-disp-wave');
  const turbWave = document.getElementById('jvne-turb-wave');
  const logo = document.querySelector('.logo-text.cynthoni-logo');

  if (!dispFine || !dispWave || !logo) return;

  let activeFineStreams = 0;
  let activeWaveStreams = 0;

  function createIndependentTrack({
    minIdle, maxIdle,
    minDur, maxDur,
    tickMs = 55,
    onStart,
    onTick,
    onEnd
  }) {
    function loop() {
      const idle = minIdle + Math.floor(Math.random() * (maxIdle - minIdle));
      setTimeout(() => {
        const dur = minDur + Math.floor(Math.random() * (maxDur - minDur));
        const endTime = performance.now() + dur;

        if (onStart) onStart();

        const interval = setInterval(() => {
          if (performance.now() >= endTime) {
            clearInterval(interval);
            if (onEnd) onEnd();
            loop();
            return;
          }
          if (onTick) onTick();
        }, tickMs);
      }, idle);
    }
    loop();
  }

  // ТРЕК 1: Мелкое пиксельно-шершавое рассыпание контура (SVG Fine)
  createIndependentTrack({
    minIdle: 2400, maxIdle: 6500,
    minDur: 180,   maxDur: 480,
    tickMs: 55,
    onStart() {
      activeFineStreams++;
      logo.classList.add('fx-shatter');
    },
    onTick() {
      turbFine.setAttribute('seed', String(Math.floor(Math.random() * 500)));
      turbFine.setAttribute('baseFrequency', `0.26 ${(0.42 + Math.random() * 0.25).toFixed(2)}`);
      dispFine.setAttribute('scale', String(5 + Math.floor(Math.random() * 11)));
    },
    onEnd() {
      activeFineStreams = Math.max(0, activeFineStreams - 1);
      if (activeFineStreams === 0) {
        dispFine.setAttribute('scale', '0');
        logo.classList.remove('fx-shatter');
      }
    }
  });

  // ТРЕК 2: Волновой перегиб и резкие горизонтальные полосы (SVG Wave)
  createIndependentTrack({
    minIdle: 3200, maxIdle: 8000,
    minDur: 150,   maxDur: 420,
    tickMs: 50,
    onStart() {
      activeWaveStreams++;
      logo.classList.add('fx-wave');
    },
    onTick() {
      turbWave.setAttribute('seed', String(Math.floor(Math.random() * 500)));
      const isSliceMode = Math.random() > 0.45;
      const freqY = isSliceMode
        ? (0.45 + Math.random() * 0.45).toFixed(2)
        : (0.06 + Math.random() * 0.10).toFixed(2);
      turbWave.setAttribute('baseFrequency', `${isSliceMode ? '0.004' : '0.022'} ${freqY}`);
      dispWave.setAttribute('scale', String(9 + Math.floor(Math.random() * 22)));
    },
    onEnd() {
      activeWaveStreams = Math.max(0, activeWaveStreams - 1);
      if (activeWaveStreams === 0) {
        dispWave.setAttribute('scale', '0');
        logo.classList.remove('fx-wave');
      }
    }
  });

  // ТРЕК 3: Верхнее призрачное эхо строки (::after)
  createIndependentTrack({
    minIdle: 3800, maxIdle: 9500,
    minDur: 350,   maxDur: 850,
    tickMs: 110,
    onStart() {
      if (!logo.classList.contains('fx-slice')) {
        logo.classList.add('fx-echo');
      }
    },
    onEnd() {
      logo.classList.remove('fx-echo');
    }
  });

  // ТРЕК 4: Внутрибуквенное раздвоение контура (::before)
  createIndependentTrack({
    minIdle: 2800, maxIdle: 7200,
    minDur: 160,   maxDur: 460,
    tickMs: 80,
    onStart() {
      if (!logo.classList.contains('fx-slice')) {
        logo.classList.add('fx-double');
      }
    },
    onEnd() {
      logo.classList.remove('fx-double');
    }
  });

  // ТРЕК 5: Жёсткий разрез пополам + RGB-хроматика
  createIndependentTrack({
    minIdle: 5000, maxIdle: 11500,
    minDur: 110,   maxDur: 280,
    tickMs: 65,
    onStart() {
      logo.classList.remove('fx-echo', 'fx-double');
      logo.classList.add('fx-slice');
      if (Math.random() > 0.45) logo.classList.add('fx-chroma');
    },
    onEnd() {
      logo.classList.remove('fx-slice', 'fx-chroma');
    }
  });

  // ТРЕК 6: Редкие короткие вспышки инверсии, сжатия и стробоскопа
  createIndependentTrack({
    minIdle: 4800, maxIdle: 12000,
    minDur: 80,    maxDur: 200,
    tickMs: 55,
    onStart() {
      const roll = Math.random();
      if (roll < 0.35) {
        logo.classList.add('fx-invert');
      } else if (roll < 0.7) {
        logo.classList.add('fx-stretch');
      } else {
        logo.classList.add('fx-strobe');
      }
    },
    onEnd() {
      logo.classList.remove('fx-invert', 'fx-stretch', 'fx-strobe');
    }
  });
})();