(function pocketSnake() {
  const screen = byId('game'),
    c = screen.getContext('2d', { alpha: false }),
    hud = byId('hud').getContext('2d');
  const field = byId('field'),
    sound = byId('sound'),
    action = byId('action'),
    reset = byId('reset'),
    pad = byId('pad');
  const { get, input, tick } = engine;
  const W = get(0),
    H = get(1),
    T = 20;
  const rand = rng(371076);
  const palette = {
    o: '#302338',
    K: '#261933',
    w: '#fffce4',
    l: '#c5f759',
    g: '#79d940',
    s: '#2b9e4c',
    d: '#19614b',
    h: '#f8ffc8',
    r: '#ff4a52',
    t: '#ff3557',
    m: '#cd2451',
    a: '#931845',
    p: '#ff9981',
    b: '#733444',
    y: '#ffd14d',
    i: '#ffef88',
    z: '#dc7a36',
  };
  function rect(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function stamp(ctx, art, x, y, scale = 1) {
    for (let j = 0; j < art.length; j++)
      for (let i = 0; i < art[j].length; i++) {
        let col = palette[art[j][i]];
        if (col) rect(ctx, x + i * scale, y + j * scale, scale, scale, col);
      }
  }
  const mark = [
    '........ooooooo........',
    '......oogggggggoo......',
    '.....oglhlllllgggo.....',
    '....ogllgggggggssgo....',
    '....olggggoogggggsgo...',
    '....olggooowoggggsgo...',
    '....ogggoKKwogggdgggo..',
    '....osggoKKKogggoosgo..',
    '.....osgggooggggggggo..',
    '.....osgggggggggggso...',
    '.....osggggoooooooo.tt.',
    '.....osggsgllllo.tttt..',
    '..oooosggsooooo.....tt.',
    '.ogggosggso............',
    'olllgoggggsoooooo......',
    'olgggggslgggggggsoo....',
    'ogssggssslggggggggso...',
    'osggsssggsooooooggso...',
    '.osgggggsooooooogsso...',
    '..osssssslgggggssso....',
    '...ooooooossssssoo.....',
    '..........oooooo.......',
  ];
  const apple = [
    '.........oo......',
    '.......ooob.oooo.',
    '.......obooggggo.',
    '........oogggso..',
    '...oooo.oooooo...',
    '..orrrroorrrroo..',
    '.orpprrrrrrrrro..',
    'orpwwprrrrrrrrro.',
    'orwwprrrrrrrrmro.',
    'orwprrrrrrrrrmro.',
    'orprrrrrrrrrmmmo.',
    'orrrrrrrrrrmmmmo.',
    '.orrrrrrrrmmmao..',
    '.omrrrrrrmmmmao..',
    '..ommmmmmmmaao...',
    '...oaaamaaaao....',
    '....ooo.oooo.....',
  ];
  const cup = [
    '...oooooooooo...',
    '...oiyyyyyyzo...',
    '.oooiwiyyyyzooo.',
    'oyooiwiyyyyzooyo',
    'oy.oiwiiyyizo.yo',
    'oyooiyyyyyyzoozo',
    '.ozoiiyyyyzzooo.',
    '..ooziyyyzzoo...',
    '....ozzyzzo.....',
    '.....oiyzo......',
    '......oyzo......',
    '.....oiyzzo.....',
    '....oiyyyzzo....',
    '...oooooooooo...',
    '...obiiyyiyzo...',
    '...oooooooooo...',
  ];
  const glyphs = {
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 2, 4, 8, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 16, 30, 1, 1, 30],
    6: [14, 16, 16, 30, 17, 17, 14],
    7: [31, 1, 2, 4, 8, 8, 8],
    8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 1, 14],
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [15, 16, 16, 16, 16, 16, 15],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16],
    G: [15, 16, 16, 23, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [31, 4, 4, 4, 4, 4, 31],
    J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 25, 21, 19, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 27, 17],
    X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    '!': [4, 4, 4, 4, 4, 0, 4],
    '+': [0, 4, 4, 31, 4, 4, 0],
    ' ': [0, 0, 0, 0, 0, 0, 0],
  };
  function lettering(ctx, s, x, y, size, col, weight = 0, gap = 1, centre = false) {
    let start = centre ? Math.round(x - ((s.length * (5 + gap) - gap) * size + weight) / 2) : x;
    for (const ch of s) {
      const bits = glyphs[ch];
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 5; i++)
          if (bits[j] & (16 >> i))
            rect(ctx, start + i * size, y + j * size, size + weight, size, col);
      start += size * (5 + gap);
    }
  }
  function branding() {
    const b = byId('logo').getContext('2d');
    stamp(b, mark, 1, 0);
    const bold = {
      S: [63, 127, 96, 126, 63, 3, 127, 126],
      N: [99, 115, 123, 127, 111, 103, 99, 99],
      A: [28, 62, 119, 99, 127, 127, 99, 99],
      K: [99, 103, 110, 124, 124, 110, 103, 99],
      E: [127, 127, 96, 126, 126, 96, 127, 127],
    };
    let pos = 27;
    for (const ch of 'SNAKE') {
      for (let row = 0; row < 8; row++)
        for (let a = 0; a < 7; a++)
          if (bold[ch][row] & (64 >> a))
            rect(b, pos + a * 2 + Math.floor((7 - row) * 0.45), 4 + row * 2, 2, 2, '#302943');
      pos += 16;
    }
    for (let i = 0; i < 3; i++)
      rect(b, 107 + (2 - i), 4 + i * 6, 5, 4, ['#f65155', '#ffa044', '#f7cb45'][i]);
  }
  const stored = (key, def) => {
    try {
      return localStorage.getItem('rattle.snake.' + key) ?? def;
    } catch {
      return def;
    }
  };
  function save(key, val) {
    try {
      localStorage.setItem('rattle.snake.' + key, val);
    } catch {}
  }
  let best = Math.min(287, Math.max(0, Number.parseInt(stored('best', '0'), 10) || 0));
  let audible = stored('sound', 'on') !== 'off',
    audio = null;
  function unlock() {
    if (!audible) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {
      audio = null;
    }
  }
  function notes(list, pace = 0.079, vol = 0.043) {
    if (!audible || !audio) return;
    const start = audio.currentTime;
    list.forEach((freq, i) => {
      const t = start + pace * i,
        o = audio.createOscillator(),
        gain = audio.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + pace * 1.28);
      o.connect(gain);
      gain.connect(audio.destination);
      o.start(t);
      o.stop(t + pace * 1.3);
    });
  }
  const numbers = (n) => String(n).padStart(3, '0');
  function scoreboard() {
    hud.clearRect(0, 0, 460, 48);
    stamp(hud, apple, 1, 6, 2);
    lettering(hud, 'SCORE', 45, 17, 2, '#ede8dc', 0, 2);
    lettering(hud, numbers(get(4)), 123, 14, 3, '#fcfff0', 1, 1.33);
    stamp(hud, cup, 292, 8, 2);
    lettering(hud, 'BEST', 335, 17, 2, '#ede8dc', 0, 2);
    lettering(hud, numbers(best), 401, 14, 3, '#ffe273', 1, 1.33);
  }
  function spark(ctx, x, y, col, s = 1) {
    rect(ctx, x - s, y - 3 * s, 2 * s, 6 * s, col);
    rect(ctx, x - 3 * s, y - s, 6 * s, 2 * s, col);
  }
  function boardArt() {
    const a = document.createElement('canvas');
    a.width = W * T;
    a.height = H * T;
    const b = a.getContext('2d');
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        rect(b, x * T, y * T, T, T, (x + y) % 2 === 0 ? '#c1e684' : '#b5de77');
      }
    for (let i = 0; i < 74; i++) {
      const x = Math.floor(rand() * W),
        y = Math.floor(rand() * H);
      if (x > 2 && x < 17 && y >= 3 && y < 13) continue;
      const xx = x * T + 5 + Math.floor(rand() * 10),
        yy = y * T + 5 + Math.floor(rand() * 10);
      if (i % 4 === 0) {
        rect(b, xx - 4, yy - 1, 2, 3, '#84bd5e');
        rect(b, xx - 2, yy + 1, 2, 2, '#84bd5e');
        rect(b, xx + 1, yy - 2, 2, 4, '#93c764');
        rect(b, xx + 3, yy - 4, 2, 3, '#93c764');
        rect(b, xx + 4, yy + 2, 2, 1, '#84bd5e');
      } else {
        rect(b, xx, yy, 3, 2, '#ecffa449');
        rect(b, xx + 4, yy - 3, 2, 2, '#92c96897');
      }
    }
    for (const [x, y] of [
      [42, 60],
      [344, 46],
      [370, 224],
      [78, 244],
      [134, 35],
      [284, 268],
    ]) {
      rect(b, x, y + 1, 2, 6, '#75b862');
      rect(b, x + 1, y + 4, 4, 2, '#65aa56');
      spark(b, x + 1, y, '#f8ffbb');
      rect(b, x, y - 1, 2, 2, '#f1bb44');
    }
    return a;
  }
  const grass = boardArt();
  const box = (x, y, w, h, col) => rect(c, x, y, w, h, col);
  function rounded(x, y, w, h, r, col) {
    x = Math.round(x);
    y = Math.round(y);
    box(x + r, y, w - 2 * r, h, col);
    box(x, y + r, w, h - 2 * r, col);
    for (let i = 1; i < r; i++) {
      const a = Math.round(r - Math.sqrt(r * r - (i - r) ** 2));
      box(x + a, y + i, w - 2 * a, 1, col);
      box(x + a, y + h - i - 1, w - 2 * a, 1, col);
    }
  }
  const xy = (id) => [(id % W) * T + T / 2, Math.floor(id / W) * T + T / 2];
  function square(x, y, r, col) {
    rounded(x - r, y - r, 2 * r, 2 * r, r - 1, col);
  }
  function stroke(points, r, offset, col) {
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      if (i) {
        const [a, b] = points[i - 1];
        if (x === a) box(x - r, Math.min(b, y) + offset, r * 2, Math.abs(b - y), col);
        else box(Math.min(a, x), y - r + offset, Math.abs(a - x), 2 * r, col);
      }
      square(x, y + offset, r, col);
    }
  }
  function pointBetween(a, b, q) {
    return [Math.round(a[0] + (b[0] - a[0]) * q), Math.round(a[1] + (b[1] - a[1]) * q)];
  }
  let body = [],
    previous = [],
    phase,
    points = 0,
    food,
    dir,
    lastMove = 0,
    grew = false,
    bubbles = [],
    bite = -999;
  let nextTick = Infinity,
    visualPhase = 0,
    newRecord = false;
  function snake(t) {
    const q =
      reduced || phase !== 1 || !previous.length
        ? 1
        : Math.min(1, Math.max(0, (t - lastMove) / Math.min(94, get(3) * 0.85)));
    const path = body.map(xy);
    if (q < 1) {
      path[0] = pointBetween(path[1], path[0], q);
      if (!grew)
        path.push(pointBetween(xy(previous[previous.length - 1]), path[path.length - 1], q));
    }
    stroke(path, 10, 3, '#80b15c');
    stroke(path, 10, 0, '#174138');
    stroke(path, 8, 0, '#198d50');
    stroke(path, 7, -1, '#48c951');
    stroke(path, 5, -3, '#8ce33f');
    for (let i = 1; i < body.length; i++) {
      let p = xy(body[i]);
      if (q < 1 && previous[i] !== undefined) p = pointBetween(xy(previous[i]), p, q);
      const [x, y] = p;
      box(x - 3, y - 4, 6, 4, '#56c949');
      box(x - 2, y - 5, 4, 6, '#56c949');
      box(x - 2, y - 4, 4, 4, '#b6f355');
      box(x - 1, y - 5, 2, 6, '#b6f355');
      box(x - 4, y - 6, 2, 1, '#e2ff83');
    }
    // The eyes always look in the direction of movement.
    const [x, y] = path[0];
    c.save();
    c.translate(x, y);
    c.rotate(((dir - 1) * Math.PI) / 2);
    const blink = !reduced && Math.floor(t / 120) % 27 === 0;
    if (phase !== 3 && ((!reduced && Math.floor(t / 200) % 9 < 4) || reduced)) {
      const tip = 16 + (!reduced && Math.floor(t / 125) % 2) * 2;
      box(8, -1, tip - 8, 3, '#952345');
      box(10, -1, tip - 10, 2, '#ff3256');
      box(tip, -3, 3, 2, '#d42a4e');
      box(tip, 1, 3, 2, '#d42a4e');
    }
    rounded(-11, -12, 23, 24, 7, '#143835');
    rounded(-9, -10, 19, 20, 6, '#299d4b');
    rounded(-8, -10, 17, 18, 6, '#91e83d');
    rounded(0, -7, 10, 14, 5, '#b7ef46');
    box(6, 2, 2, 2, '#397045');
    box(6, -4, 2, 2, '#397045');
    for (const ey of [-7, 7]) {
      if (phase === 3) {
        for (let j = -2; j <= 2; j++) {
          box(j - 2, ey + j - 1, 2, 2, '#192637');
          box(j - 2, ey - j - 1, 2, 2, '#192637');
        }
      } else if (blink) {
        box(-5, ey - 1, 8, 2, '#193532');
      } else {
        rounded(-7, ey - 5, 11, 10, 3, '#142e31');
        rounded(-5, ey - 4, 8, 8, 2, '#fffde8');
        rounded(-2, ey - 3, 5, 6, 2, '#1a2331');
        box(-2, ey - 2, 2, 2, '#ffffff');
      }
    }
    c.restore();
  }
  function fruit(t) {
    if (food >= W * H) return;
    let [x, y] = xy(food);
    let bob = reduced ? 0 : Math.round(Math.sin(t * 0.005) * 1.4);
    rounded(x - 8, y + 6, 16, 4, 2, '#86b756');
    stamp(c, apple, x - 8, y - 10 + bob);
    if (!reduced && Math.sin(t * 0.006) > 0.27) spark(c, x + 10, y - 10 + bob, '#fffdd6');
  }
  function pop(t) {
    if (reduced) return;
    const [x, y] = xy(body[0]);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      bubbles.push({
        x,
        y,
        dx: Math.cos(a) * (15 + rand() * 14),
        dy: Math.sin(a) * 25 - 10,
        hue: ['#ffed57', '#ffffdb', '#ff6153'][i % 3],
        t,
      });
    }
    bite = t;
  }
  function effects(t) {
    bubbles = bubbles.filter((p) => t - p.t < 420);
    bubbles.forEach((p) => {
      const k = (t - p.t) / 420;
      let m = Math.round(4 * (1 - k)) + 1;
      box(p.x + p.dx * k, p.y + p.dy * k + 16 * k * k, m, m, p.hue);
    });
    if (t - bite < 495) {
      let [x, y] = xy(body[0]);
      x = Math.min(385, Math.max(15, x));
      y = Math.max(2, Math.floor(y - 22 - (t - bite) / 23));
      lettering(c, '+1', x, y + 1, 2, '#28513c', 1, 1.5, true);
      lettering(c, '+1', x, y, 2, '#ffffd7', 0, 1.5, true);
    }
  }
  function prompt(text, y, flashing) {
    let width = 20 + text.length * 19 + 30;
    const x = Math.floor((400 - width) / 2);
    rounded(x, y + 4, width, 38, 7, '#6ca14a');
    rounded(x, y, width, 38, 7, '#17172d');
    rounded(x + 2, y + 2, width - 4, 32, 6, '#413758');
    rounded(x + 2, y + 4, width - 4, 30, 5, '#302a45');
    const dx = x + 14 + (!reduced && flashing && Math.sin(visualPhase * 0.006) > 0.25 ? 2 : 0);
    for (let j = 0; j < 5; j++) box(dx + j * 2, y + 10 + j * 2, 3, 18 - j * 4, '#ffda65');
    lettering(c, text, x + 36, y + 8, 3, '#fff8db', 1, 1.3);
  }
  function overlay() {
    if (phase === 0) {
      prompt('START', 201, true);
      return;
    }
    if (phase === 1) return;
    box(0, 0, 400, 300, '#1e254b68');
    const words = phase === 2 ? 'PAUSED' : phase === 3 ? 'GAME OVER' : 'YOU WIN!';
    rounded(59, 72, 282, 161, 10, '#2222364d');
    rounded(59, 66, 282, 161, 10, '#211c34');
    rounded(62, 69, 276, 155, 8, '#fcf9da');
    rounded(62, 73, 276, 149, 8, '#fff4cb');
    lettering(c, words, 200, 89, 4, phase === 3 ? '#ae284d' : '#302a48', 2, 1.6, true);
    const text = (newRecord && phase !== 2 ? 'NEW BEST ' : 'SCORE ') + numbers(points);
    lettering(c, text, 200, 133, 2, '#514565', 0, 2, true);
    prompt(phase === 2 ? 'RESUME' : 'REPLAY', 163, false);
  }
  function draw(t) {
    visualPhase = t;
    c.drawImage(grass, 0, 0);
    fruit(t);
    snake(t);
    effects(t);
    overlay();
  }
  function sync(t) {
    const phaseBefore = phase,
      old = points;
    phase = get(2);
    points = get(4);
    dir = get(5);
    food = get(6);
    body = Array.from({ length: get(7) }, (_, i) => get(8 + i));
    if (phase === 1 && points > old) {
      pop(t);
      notes([880, 1320], 0.062);
    }
    if (points > best) {
      best = points;
      save('best', best);
      newRecord = true;
    }
    if (phase !== phaseBefore || points !== old) {
      const state = ['Ready', 'Playing', 'Paused', 'Game over', 'Board cleared'][phase];
      const verb = ['Start', 'Pause', 'Resume', 'Play again', 'Play again'][phase];
      field.setAttribute('aria-label', verb + ' game');
      action.setAttribute('aria-label', verb);
      action.dataset.running = phase === 1;
      byId('status').textContent = state + '. Score ' + points + '. Best ' + best + '.';
      if (phase === 3) {
        notes([392, 295, 220, 147], 0.102);
        if (!reduced)
          field.animate?.(
            [
              { transform: 'translateX(0)' },
              { transform: 'translateX(-3px)' },
              { transform: 'translateX(3px)' },
              { transform: 'translateX(0)' },
            ],
            { duration: 110, iterations: 2 }
          );
      } else if (phase === 4) notes([392, 523, 659, 784, 1046, 1318], 0.105);
      scoreboard();
    }
  }
  function command(key) {
    const t = performance.now(),
      before = phase;
    if (key !== 6) unlock();
    input(key);
    const playing = get(2) === 1;
    if (key === 5 || (playing && (before === 3 || before === 4))) {
      newRecord = false;
      previous = [];
      bubbles = [];
      bite = -999;
    }
    if (!playing) nextTick = Infinity;
    if (playing && (before !== 1 || key === 5)) {
      previous = [];
      bubbles = [];
      nextTick = t + get(3) + (before === 2 ? 110 : 180);
      notes(before === 2 ? [587, 881] : [392, 523, 784], 0.075);
    }
    if (before === 1 && get(2) === 2 && key !== 6) notes([660, 440], 0.05);
    sync(t);
    draw(t);
  }
  let lastFrame = -1e6;
  function cycle(t) {
    if (!document.hidden) {
      let moved = false;
      if (phase === 1 && t - nextTick > 600) hide();
      if (phase === 1 && t >= nextTick) {
        previous = body;
        tick();
        grew = get(4) > points;
        lastMove = t;
        sync(t);
        // Avoid a catch-up burst after a suspended tab or a slow device.
        nextTick = phase === 1 ? Math.max(nextTick + get(3), t + get(3) * 0.82) : Infinity;
        moved = true;
      }
      if (
        moved ||
        (phase === 1 && !reduced) ||
        (!reduced && phase === 0 && t - lastFrame >= 66) ||
        (t - bite < 580 && t - lastFrame > 16)
      ) {
        draw(t);
        lastFrame = t;
      }
    }
    requestAnimationFrame(cycle);
  }
  function flash(el) {
    el.classList.add('pressed');
    clearTimeout(el._off);
    el._off = setTimeout(() => el.classList.remove('pressed'), 115);
  }
  function turn(key) {
    pad.dataset.dir = String(key);
    clearTimeout(pad._off);
    pad._off = setTimeout(() => delete pad.dataset.dir, 110);
    command(key);
  }
  function toggle() {
    audible = !audible;
    sound.setAttribute('aria-pressed', audible);
    save('sound', audible ? 'on' : 'off');
    if (audible) {
      unlock();
      notes([523, 784], 0.068);
    }
  }
  // Pointer handlers prevent default touch scrolling. Explicitly focus the
  // game on a player gesture so keyboard input also works in embedded previews.
  byId('unit').addEventListener(
    'pointerdown',
    (e) => {
      if (e.button === 0) byId('unit').focus({ preventScroll: true });
    },
    true
  );
  function bind(el, fn) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      flash(el);
      fn();
    });
    el.addEventListener('click', (e) => {
      if (e.detail === 0) {
        flash(el);
        fn();
      }
    });
  }
  bind(action, () => command(4));
  bind(sound, toggle);
  bind(reset, () => command(5));
  function padDirection(e) {
    const b = pad.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2;
    if (x * x + y * y < (b.width * 0.115) ** 2) return -1;
    return Math.abs(x) > Math.abs(y) ? (x < 0 ? 3 : 1) : y > 0 ? 2 : 0;
  }
  let finger = null,
    held = -1;
  pad.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    finger = e.pointerId;
    held = padDirection(e);
    if (held >= 0) turn(held);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger) return;
    const key = padDirection(e);
    if (key >= 0 && held !== key) turn(key);
    held = key;
  });
  pad.addEventListener('lostpointercapture', () => (finger = null));
  pad.querySelectorAll('button').forEach((btn) =>
    btn.addEventListener('click', (e) => {
      if (e.detail === 0) turn(+btn.dataset.key);
    })
  );
  let track = null;
  field.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || track !== null) return;
    e.preventDefault();
    unlock();
    field.setPointerCapture(e.pointerId);
    track = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  });
  function swipe(e) {
    if (!track || track.id !== e.pointerId) return;
    const x = e.clientX - track.x,
      y = e.clientY - track.y;
    if (Math.max(Math.abs(x), Math.abs(y)) >= Math.max(12, field.clientWidth * 0.042)) {
      if (phase <= 1) turn(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0);
      track.x = e.clientX;
      track.y = e.clientY;
      track.moved = true;
    }
  }
  field.addEventListener('pointermove', swipe);
  field.addEventListener('pointerup', (e) => {
    if (!track || track.id !== e.pointerId) return;
    swipe(e);
    if (!track.moved) {
      flash(action);
      command(4);
    }
    track = null;
  });
  field.addEventListener('lostpointercapture', () => (track = null));
  field.addEventListener('click', (e) => {
    if (e.detail === 0) command(4);
  });
  const keys = {
    ArrowUp: 0,
    KeyW: 0,
    ArrowRight: 1,
    KeyD: 1,
    ArrowDown: 2,
    KeyS: 2,
    ArrowLeft: 3,
    KeyA: 3,
  };
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const code = e.code;
    if (code === 'Enter' && e.target.closest?.('button')) return;
    if (!(code in keys) && !['KeyP', 'KeyR', 'KeyM', 'Space', 'Enter', 'Escape'].includes(code))
      return;
    e.preventDefault();
    if (e.repeat) return;
    if (code in keys) turn(keys[code]);
    else if (code === 'KeyR') {
      flash(reset);
      command(5);
    } else if (code === 'KeyM') {
      flash(sound);
      toggle();
    } else if (code !== 'Escape' || phase === 1 || phase === 2) {
      flash(action);
      command(4);
    }
  });
  function hide() {
    if (phase === 1) command(6);
    track = null;
    finger = null;
  }
  addEventListener('blur', hide);
  addEventListener('pagehide', hide);
  document.addEventListener('freeze', hide);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hide();
  });
  sound.setAttribute('aria-pressed', audible);
  engine.reset(Math.floor(Math.random() * 65536));
  branding();
  sync(0);
  draw(0);
  requestAnimationFrame(cycle);
})();
