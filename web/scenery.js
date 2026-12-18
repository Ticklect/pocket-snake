// A low-resolution, layered sunset. Only the sky points twinkle after painting.
function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
(function landscape() {
  const canvas = byId('valley'),
    c = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  let stars = [],
    pic,
    frame = 0;
  function paint() {
    const w = (canvas.width = Math.max(
        64,
        Math.min(2048, Math.round((304 * innerWidth) / Math.max(innerHeight, 1)))
      )),
      h = (canvas.height = 304);
    const random = rng(382);
    const roll = (lo, hi) => Math.floor(lo + random() * (hi - lo + 1));
    const rect = (x, y, dx, dy, k) => {
      c.fillStyle = k;
      c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(dx), Math.ceil(dy));
    };
    const grad = c.createLinearGradient(0, 0, 0, 212);
    [
      '#201952',
      '#352064',
      '#4e2b87',
      '#7044ad',
      '#a35ac5',
      '#dc70b7',
      '#fa858e',
      '#ffba77',
      '#ffe69a',
    ].forEach((v, i) => grad.addColorStop(i / 8, v));
    rect(0, 0, w, h, grad);
    stars = [];
    for (let i = 0; i < w * 0.4; i++) {
      const x = roll(0, w),
        y = roll(0, 125);
      if (y > 78 && random() < 0.58) continue;
      const big = i % 12 === 0;
      rect(x, y, 1, 1, big ? '#fff5c6' : ['#e8cdfa99', '#f5e3ffcc', '#e1aafa66'][i % 3]);
      if (big) {
        rect(x - 1, y, 3, 1, '#ffeec68c');
        rect(x, y - 1, 1, 3, '#ffecca9e');
        stars.push({ x, y, t: random() * 6 });
      }
    }
    function moon(x, y, r) {
      const glow = c.createRadialGradient(x, y, 2, x, y, 3.2 * r);
      glow.addColorStop(0, '#ffe1b333');
      glow.addColorStop(1, '#ffcdb500');
      rect(x - 4 * r, y - 4 * r, r * 8, r * 8, glow);
      for (let a = -r; a <= r; a++)
        for (let b = -r; b <= r; b++) {
          if (a * a + b * b <= r * r && (a - 6) ** 2 + (b + 4) ** 2 > (r - 0.5) ** 2)
            rect(x + a, y + b, 1, 1, a * a + b * b > (r - 1) ** 2 || b > 6 ? '#ffd68f' : '#fff8d1');
        }
    }
    moon(Math.round(w * 0.846), 42, 11);
    function meteor(x, y, len) {
      for (let i = 0; i < len; i++) {
        c.globalAlpha = (1 - i / len) ** 1.55;
        rect(x + i, y - Math.floor(i / 2), 2, 1, '#ffe4c4');
      }
      c.globalAlpha = 1;
      rect(x, y - 1, 1, 3, '#ffffe0');
      rect(x - 1, y, 3, 1, '#fffbe1');
    }
    meteor(w * 0.14, 48, 26);
    meteor(w * 0.735, 77, 13);
    // Clouds are built from stepped, overlapping tops and thin luminous rims.
    const cloud = (x, y, width, height, f, b) => {
      const parts = Array.from({ length: 9 }, () => [
        random(),
        0.04 + random() * 0.19,
        0.25 + 0.75 * random(),
      ]);
      for (let i = 0; i < width; i++) {
        const q = i / width;
        let n = 0;
        for (const [p, r, z] of parts)
          n = Math.max(n, z * Math.sqrt(Math.max(0, 1 - ((q - p) / r) ** 2)));
        const a = Math.max(
          1,
          Math.round(0.55 * height * (0.12 + n) * Math.sin(Math.PI * q) ** 0.55) * 2
        );
        const d = Math.round(Math.sin(q * 12) * 0.5) + 1;
        rect(x + i, y - a, 1, a, f);
        rect(x + i, y - d, 1, 1 + d, b);
      }
      for (let j = 0; j < 5; j++) rect(x + roll(-8, width - 5), y + roll(1, 5), roll(4, 19), 1, b);
    };
    cloud(-27, 91, w * 0.21, 12, '#ae5abf', '#e37bc7');
    cloud(w * 0.18, 109, w * 0.15, 7, '#bf64c3', '#f184bd');
    cloud(w * 0.76, 103, w * 0.29, 14, '#ad5bbe', '#f47bbb');
    cloud(w * 0.84, 125, w * 0.22, 9, '#e66db1', '#ff9aaf');
    cloud(-18, 139, w * 0.39, 17, '#ef76a4', '#ffaca0');
    for (let i = 0; i < 32; i++) rect(roll(0, w), roll(126, 179), roll(4, 37), 1, '#ffb3946b');
    const shore = 214;
    function ridge(base, amp, freq, phase, col, rim) {
      const heights = [];
      for (let x = 0; x < w; x++) {
        const z = x / freq + phase;
        heights[x] = Math.round(
          base +
            amp *
              (Math.sin(z) * 0.65 +
                0.32 * Math.sin(z * 2.12 + 1.5) +
                0.17 * Math.sin(z * 5.1) +
                0.056 * Math.sin(z * 13.2)) +
            random() * 1.6
        );
      }
      for (let x = 0; x < w; x++) {
        let y = heights[x];
        rect(x, y, 1, shore - y + 1, col);
        let n = Math.max(heights[x + 4] || y, heights[x + 1] || y) - y;
        if (x > w / 2) n = (heights[x - 5] || y) - y;
        if (n > 0) rect(x, y, 1, n, rim);
      }
    }
    ridge(174, 15, 27, 2.3, '#bf619e', '#f48c9d');
    ridge(186, 21, 31, 5.2, '#954ea0', '#b05ca9');
    ridge(199, 14, 20, 4, '#683c90', '#804699');
    const lake = c.createLinearGradient(0, shore, 0, 285);
    lake.addColorStop(0, '#e682b4');
    lake.addColorStop(0.31, '#b761ae');
    lake.addColorStop(1, '#472e7b');
    rect(0, shore, w, 92, lake);
    for (let i = 0; i < w * 1.9; i++) {
      rect(
        roll(0, w),
        roll(shore, 279),
        roll(1, 13),
        1,
        random() > 0.52 ? '#ffbdb656' : '#50276940'
      );
    }
    function pine(x, y, k, col) {
      const branch = k / 5.6;
      rect(x - 1, y - k, 2, k + 2, col);
      for (let j = 0; j < 6; j++) {
        let start = Math.round(y - k + j * k * 0.12),
          len = Math.max(3, Math.floor(k * 0.245));
        let max = branch * (0.45 + j * 0.125);
        for (let i = 1; i < len; i++) {
          let l = Math.round((i / len) * max + random() * 1.3);
          rect(x - l, start + i, 2 * l + 1, 1, col);
          if (l > 1 && random() < 0.43) rect(x + ((j + i) % 2 ? -l : l), start + i, 1, 2, col);
        }
      }
    }
    function coast(start, extra, dep, amp, col, max) {
      let y = 0;
      for (let x = 0; x < w; x++) {
        const t = Math.min(x, w - x) / w;
        y = Math.round(
          start +
            Math.min(1, t * 3.7) * extra +
            Math.sin(x / 24 + dep) * amp +
            Math.cos(x / 8 + dep) * amp * 0.38
        );
        rect(x, y, 1, h - y, col);
        if (random() < 0.34) pine(x, y + 1, roll(Math.round(max * 0.35), max), col);
      }
    }
    coast(212, 36, 4, 6, '#4b327a', 13);
    // Reflections in the strip of water left between the headlands.
    for (let i = 0; i < w * 0.4; i++) rect(roll(0, w), roll(220, 243), roll(2, 12), 1, '#f391c12d');
    coast(227, 45, 2, 5, '#31235e', 27);
    coast(252, 37, 7, 6, '#221a4b', 43);
    coast(269, 31, 3, 5, '#151236', 29);
    for (const [side, t, y, k] of [
      [1, 0.029, 275, 98],
      [1, 0.083, 283, 72],
      [1, 0.179, 288, 51],
      [-1, 0.012, 271, 76],
      [-1, 0.063, 286, 116],
      [-1, 0.116, 285, 68],
      [-1, 0.21, 297, 45],
    ]) {
      pine(Math.round(w * (side === 1 ? t : 1 - t)), y, k, '#151236');
    }
    rect(0, 288, w, 16, '#151236');
    for (let i = 0; i < w / 6; i++) {
      const x = roll(0, w),
        y = roll(259, 301);
      if (Math.abs(x - w * 0.5) > w * 0.225 && random() < 0.52)
        rect(x, y, roll(1, 2), 1, random() > 0.6 ? '#74418d' : '#433172');
    }
    // Keep a clean copy for animation of tiny stars only.
    pic = c.getImageData(0, 0, w, h);
  }
  paint();
  addEventListener('resize', paint);
  if (!reduced)
    setInterval(() => {
      if (document.hidden) return;
      frame++;
      for (const s of stars) {
        let { x, y, t } = s;
        c.putImageData(pic, 0, 0, x - 2, y - 2, 5, 5);
        if (Math.sin(frame * 0.32 + t) > 0.72) {
          c.fillStyle = '#fff7ce';
          c.fillRect(x - 1, y, 3, 1);
          c.fillRect(x, y - 1, 1, 3);
        }
      }
    }, 250);
})();
