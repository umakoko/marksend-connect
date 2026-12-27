// 紹介ページの動く見本。iPad の中の動画の時刻に合わせて、ペン・PC の画面・チャットを動かす（外とのやりとりはしない）。
(() => {
  const $ = (id) => document.getElementById(id);
  const demo = $('demo');
  const film = $('film');
  const steps = [...$('steps').children];
  const tabs = [...$('tabs').children];
  const button = $('play');

  // 見本は 2 つ：画面を撮る・画面を録画する。from は始まりの時刻（秒）。ほかの時刻は、始まりから数える。
  const PARTS = [
    {
      from: 0, end: 15, first: ['撮る', 'camera'], taps: [[1.6, 94], [8.7, 1144]], full: 2.4, sent: 9.1, steps: [0, 3, 8.5, 10.4],
      picture: 'img/sent-shot.webp', memo: 'ボタンを大きく。写真はもっと明るく', reply: '「いすを見る」のボタンを大きくして、部屋の写真を明るくしました。',
      asked: '家具の店のトップページを作って', answered: 'localhost:3000 に作りました。', file: 'Hero.tsx を直す',
    },
    {
      from: 15, end: 34, first: ['録画', 'video'], taps: [[1.8, 142], [4.9, 142], [12.4, 1144]], full: 5.8, sent: 12.8, steps: [0, 6.4, 12.2, 14.1],
      picture: 'img/sent-rec.webp', memo: '左から弧を描いて来て、最後に小さくはずむ', reply: 'いすが線のとおりに来て、着いてから 1 回はずむように直しました。',
      asked: 'いすの CM を 15 秒で作って', answered: 'CM を作りました。', file: 'chair_cm.py を直す',
    },
  ];
  const FLASH = 1.7; // 撮った瞬間（1 つめの見本）
  const RECORD = [1.85, 4.9]; // 録画している間（2 つめの見本）
  const PEN = [[0.3, 9.4], [15.3, 28]]; // ペンを出しておく間

  // ペン先の通り道 [時刻, 横, 縦]（iPad の画面を 1180×820 としたときの場所）。線を描く所は、動画を撮ったときの場所。
  const WAY = [
    [0.3, 1240, 700], [1.4, 94, 30], [1.8, 94, 30], [2.6, 420, 500], [3.5, 115, 438], [3.54, 133, 437],
    [3.58, 151, 438], [3.62, 167, 441], [3.67, 180, 446], [3.71, 191, 453], [3.75, 199, 461], [3.79, 203, 470],
    [3.83, 200, 479], [3.88, 192, 487], [3.92, 177, 494], [3.96, 160, 498], [4, 141, 498], [4.04, 123, 496],
    [4.08, 108, 491], [4.12, 95, 486], [4.17, 85, 478], [4.21, 79, 469], [4.25, 78, 460], [4.29, 83, 451],
    [4.33, 95, 443], [4.38, 111, 437], [4.42, 131, 435], [4.46, 140, 435], [4.9, 713, 309], [4.95, 773, 295],
    [5, 838, 292], [5.05, 899, 299], [5.1, 954, 313], [5.15, 1000, 333], [5.2, 1036, 359], [5.25, 1061, 389],
    [5.3, 1069, 422], [5.35, 1056, 456], [5.4, 1021, 487], [5.45, 968, 509], [5.5, 904, 521], [5.55, 838, 521],
    [5.6, 776, 511], [5.65, 722, 495], [5.7, 677, 472], [5.75, 643, 444], [5.8, 622, 412], [5.85, 620, 377],
    [5.9, 640, 342], [5.95, 682, 313], [6, 741, 293], [6.05, 774, 287], [6.3, 1010, 560], [8.1, 1010, 560],
    [8.65, 1144, 788], [8.9, 1144, 788], [9.5, 1240, 700], [15.3, 1240, 700], [16.4, 142, 30], [16.8, 142, 30],
    [17.5, 1130, 430], [19.1, 1130, 430], [19.7, 142, 30], [20, 142, 30], [20.6, 300, 400], [21.8, 173, 716],
    [21.85, 177, 716], [21.9, 182, 716], [21.95, 190, 716], [22, 199, 716], [22.05, 210, 716], [22.1, 222, 716],
    [22.15, 235, 716], [22.2, 249, 716], [22.25, 264, 716], [22.3, 280, 716], [22.35, 296, 716], [22.4, 312, 716],
    [22.45, 328, 716], [22.5, 344, 716], [22.55, 360, 716], [22.6, 375, 716], [22.65, 389, 716], [22.7, 402, 716],
    [22.75, 414, 716], [22.8, 425, 716], [22.85, 434, 716], [22.9, 442, 716], [22.95, 447, 716], [23, 451, 716],
    [23.05, 452, 716], [23.5, 345, 262], [23.55, 383, 224], [23.6, 419, 198], [23.65, 454, 185], [23.7, 487, 185],
    [23.75, 518, 197], [23.8, 547, 222], [23.85, 574, 259], [23.9, 600, 309], [23.95, 624, 371], [24, 646, 446],
    [24.05, 646, 446], [24.15, 646, 446], [24.2, 654, 423], [24.24, 661, 405], [24.29, 669, 392], [24.33, 677, 385],
    [24.38, 684, 382], [24.42, 692, 385], [24.47, 700, 392], [24.52, 708, 405], [24.56, 716, 423],
    [24.61, 724, 446], [24.65, 724, 446], [24.75, 700, 418], [24.79, 706, 429], [24.82, 712, 438],
    [24.86, 717, 444], [24.9, 722, 448], [24.94, 727, 448], [24.98, 731, 447], [25.01, 736, 442], [25.05, 739, 435],
    [25.09, 743, 425], [25.12, 746, 412], [25.16, 746, 412], [25.5, 1030, 560], [26.8, 1030, 560],
    [27.35, 1144, 788], [27.6, 1144, 788], [28.2, 1240, 700],
  ];

  // ペン先が画面に付いている間（線を描く・ボタンを押す）。ほかの間は、少し浮かせる。
  const TOUCH = [
    [1.55, 1.75], [3.5, 4.46], [4.9, 6.05], [8.65, 8.85],
    [16.75, 16.95], [19.85, 20], [21.8, 23.05], [23.5, 24.05], [24.15, 24.65], [24.75, 25.16], [27.35, 27.55],
  ];
  const DRAW = [1, 2, 7, 8, 9].map((i) => TOUCH[i]); // そのうち、赤い線を描いている間
  const PEN_LONG = 672; // ペンの絵の長さ
  const ELBOW = [1500, 1750]; // 書く人のひじ。画面の右下の、手前にある

  const between = (t, [from, to]) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  const on = (id, yes) => $(id).classList.toggle('on', yes);
  const label = (node, text, icon) => { setText(node.lastElementChild, text); node.firstElementChild.className = `ms-icon ms-icon--${icon} ms-icon--s`; };
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

  function penAt(t) {
    const next = WAY.findIndex((w) => w[0] > t);
    if (next < 1) return (next === 0 ? WAY[0] : WAY.at(-1)).slice(1);
    const [a, b] = [WAY[next - 1], WAY[next]];
    let x = between(t, [a[0], b[0]]);
    if (b[0] - a[0] > 0.2) x = x * x * (3 - 2 * x); // 長く動くときは、なめらかに
    return [a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
  }

  // 手で持っているような傾き。返すのは、ペン先からペンの後ろまでの向きと長さ（真上から見た形）。
  function leanAt(time, [x, y]) {
    // ひじから先の向きで、もとの傾きが決まる
    const arm = Math.atan2(ELBOW[1] - y, ELBOW[0] - x) - 0.5;
    // 手はペン先より先に動くので、進む向きへ傾く。前後 0.24 秒の動きをならして、がくがくさせない
    let [vx, vy, sum] = [0, 0, 0];
    for (let d = -0.24; d < 0.25; d += 0.04) {
      const weight = Math.exp(-((d / 0.12) ** 2));
      const [px, py] = penAt(time + d);
      vx += weight * d * px;
      vy += weight * d * py;
      sum += weight * d * d;
    }
    const speed = Math.hypot(vx, vy) / sum;
    const push = (0.35 / (1 + (0.35 * speed) / 220)) / sum;
    const [tx, ty] = [430 * Math.cos(arm) + vx * push, 430 * Math.sin(arm) + vy * push];
    return [tx, ty, Math.min(640, Math.max(240, Math.hypot(tx, ty)))];
  }

  function movePen(time) {
    const tip = penAt(time);
    const [tx, ty, long] = leanAt(time, tip);
    const away = Math.min(1, ...TOUCH.map(([from, to]) => Math.max(from - time, time - to, 0) / 0.3));
    const lift = away * away * (3 - 2 * away);
    const place = (id, x, y, dx, dy) => $(id).setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI + 90).toFixed(2)}) scale(1 ${(Math.hypot(dx, dy) / PEN_LONG).toFixed(3)})`);
    const size = long / Math.hypot(tx, ty);
    const [dx, dy] = [tx * size, ty * size];
    place('pen-body', tip[0], tip[1] - 14 * lift, dx, dy);
    // 影は、浮いている高さの分だけ左下へずれる。ペンが立つほど、影は後ろの方で離れる
    const high = Math.sqrt(PEN_LONG ** 2 - long ** 2);
    place('pen-shadow', tip[0] - 14 * lift, tip[1] + 20 * lift, dx - high * 0.12, dy + high * 0.2);
  }

  // 動画の線は、ペン先より少しおくれて出る。その間を同じ赤い線でつないで、ペン先と線の先をそろえる
  function drawWet(time) {
    const LATE = 0.16;
    const line = DRAW.find(([from, to]) => time > from && time < to + LATE);
    const points = [];
    if (line) for (let t = Math.max(line[0], time - LATE), to = Math.min(line[1], time); t < to; t += 0.01) points.push(penAt(t));
    if (line && time < line[1]) points.push(penAt(time));
    $('wet').setAttribute('points', points.map((p) => p.map((v) => v.toFixed(1)).join()).join(' '));
  }

  function show(time) {
    const index = time < PARTS[1].from ? 0 : 1;
    const part = PARTS[index];
    const t = time - part.from;

    movePen(time);
    drawWet(time);
    const shown = PEN[index];
    $('pen').style.opacity = Math.min(between(time, [shown[0], shown[0] + 0.3]), 1 - between(time, [shown[1] - 0.3, shown[1]]));
    const tap = part.taps.find(([at]) => t >= at && t < at + 0.45);
    $('tap').style.opacity = tap ? 0.5 * (1 - between(t, [tap[0], tap[0] + 0.45])) : 0;
    if (tap) {
      $('tap').setAttribute('cx', tap[1]);
      $('tap').setAttribute('cy', tap[1] > 1000 ? 788 : 30);
    }

    demo.classList.toggle('half', t < part.full); // PC の画面も見せながら、撮る
    demo.classList.toggle('pc-view', t >= part.sent);
    $('window').classList.toggle('flash', index === 0 && t >= FLASH && t < FLASH + 0.12);
    $('window').classList.toggle('rec', index === 1 && t >= RECORD[0] && t < RECORD[1]);
    const fixed = t >= part.sent + 2.7;
    on('site-after', index === 0 && fixed);
    setText($('state'), fixed ? '直した後' : '直す前');
    on('clip', index === 1);
    if (index === 1 && fixed && !$('clip-after').classList.contains('on')) $('clip-after').currentTime = 0; // 直した動きを、はじめから見せる
    on('clip-after', index === 1 && fixed);
    on('mine', t >= part.sent + 0.6);
    on('work', t >= part.sent + 1);
    $('read').classList.toggle('ok', t >= part.sent + 1.5);
    $('fix').classList.toggle('ok', fixed);
    on('done', t >= part.sent + 3);
    if ($('sent').getAttribute('src') !== part.picture) $('sent').src = part.picture;
    for (const [id, text] of [['memo', part.memo], ['done', part.reply], ['asked', part.asked], ['answered', part.answered], ['file', part.file]]) setText($(id), text);

    tabs.forEach((tab, i) => tab.setAttribute('aria-selected', String(i === index)));
    label(steps[0], ...part.first);
    const now = part.steps.findLastIndex((at) => t >= at);
    steps.forEach((step, i) => step.classList.toggle('now', i === now));
  }

  const STILL = 8.4; // 動かさないときに見せる所
  const clips = [...document.querySelectorAll('.cards video')];
  const screens = [$('clip'), $('clip-after')];
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  let frame = 0;

  function tick() {
    show(film.currentTime);
    frame = requestAnimationFrame(tick);
  }

  const run = (video, yes) => {
    if (!yes) video.pause();
    // 省電力のときなどは、押すまで動かせない
    else if (video.paused) video.play().catch((err) => { if (video === film && err.name === 'NotAllowedError') setPlaying(false); });
  };

  function update() {
    cancelAnimationFrame(frame);
    label(button, ...(playing ? ['止める', 'pause'] : ['動かす', 'play']));
    for (const video of [film, ...screens]) run(video, playing && seen);
    for (const video of clips) run(video, playing && Boolean(video.dataset.seen));
    if (playing && seen) tick();
  }

  function setPlaying(yes) {
    playing = yes;
    update();
  }

  // 見えているときだけ動かす
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (target === demo) seen = isIntersecting;
      else if (isIntersecting) target.dataset.seen = '1';
      else delete target.dataset.seen;
    }
    update();
  }, { threshold: 0.25 });

  button.addEventListener('click', () => setPlaying(!playing));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    film.currentTime = PARTS[i].from;
    setPlaying(true);
  }));
  film.addEventListener('seeked', () => show(film.currentTime));

  // 見た目を確かめるとき用：アドレスに ?t=秒 をつけると、その所で止まる
  const fixed = Number(new URLSearchParams(location.search).get('t'));
  if (fixed) playing = false;
  if (!playing) film.currentTime = fixed || STILL;
  show(playing ? 0 : fixed || STILL);
  demo.classList.add('ready');
  button.hidden = false;
  for (const target of [demo, ...clips]) watcher.observe(target);
})();
