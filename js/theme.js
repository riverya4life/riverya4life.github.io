(() => {
  const accentHue = 345;
  const accentSaturation = 29;
  const accentLightness = 38;
  const pageColor = '#100d12';

  window.applyAccent = function() {
    const iconColor = `hsl(${accentHue}, ${accentSaturation}%, ${accentLightness}%)`;
    document.documentElement.style.setProperty('--icon-bg', iconColor);
    document.documentElement.style.setProperty('--icon-glow', `hsla(${accentHue}, ${accentSaturation}%, ${accentLightness}%, 0.16)`);
    document.documentElement.style.setProperty('--icon-tint', `hsla(${accentHue}, ${accentSaturation}%, ${accentLightness}%, 0.08)`);
    document.documentElement.style.setProperty('--icon-border', `hsla(${accentHue}, ${accentSaturation}%, ${accentLightness}%, 0.34)`);
    document.documentElement.style.setProperty('--glitch-1', 'hsla(345, 31%, 44%, 0.45)');
    document.documentElement.style.setProperty('--glitch-2', 'hsla(320, 24%, 38%, 0.4)');
    document.documentElement.style.setProperty('--bg-page', pageColor);
  };

  const sources = [
    'https://avatars.githubusercontent.com/u/111198704?s=96&v=4',
    'assets/favicon.png'
  ];

  function extract(img) {
    try {
      const N = 48, c = document.createElement('canvas');
      c.width = c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data;
      const bins = Array.from({ length: 24 }, () => ({ w: 0, sn: 0, cs: 0, sat: 0 }));
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), df = max - min;
        const sat = max ? df / max : 0;
        if (d[i + 3] < 200 || max < .2 || sat < .25) continue;
        let h = df === 0 ? 0 : max === r ? ((g - b) / df) % 6 : max === g ? (b - r) / df + 2 : (r - g) / df + 4;
        h = ((h * 60) + 360) % 360;
        const w = sat * sat * max, rad = h * Math.PI / 180, bin = bins[Math.floor(h / 15) % 24];
        bin.w += w; bin.sn += Math.sin(rad) * w; bin.cs += Math.cos(rad) * w; bin.sat += sat * w;
      }
      const best = bins.reduce((a, b) => b.w > a.w ? b : a);
      if (best.w <= 0) return false;
      const h = (Math.atan2(best.sn, best.cs) * 180 / Math.PI + 360) % 360, sat = best.sat / best.w;
      window.applyAccent(h, sat);
      return true;
    } catch (e) { return false; }
  }

  (function tryNext(i) {
    if (i >= sources.length) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { if (!extract(img)) tryNext(i + 1); };
    img.onerror = () => tryNext(i + 1);
    img.src = sources[i];
  })(0);
})();