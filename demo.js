// 紹介ページの動く見本。iPad の中の動画の時刻に合わせて、ペン・PC の画面・チャットを動かす（このサイトの動画のほかは、何も受け取らない・送らない）。
(() => {
  const $ = (id) => document.getElementById(id);
  const demo = $('demo');
  const film = $('film');
  const steps = [...$('steps').children];
  const tabs = [...$('tabs').children];
  const button = $('play');

  // 見本は 3 つ：画面を撮る・画面を録画する・囲んで動かす。時刻は秒で、それぞれの見本の始まりから数える。
  // way：ペン先の通り道 [時刻, 横, 縦]（iPad の画面を 1180×820 としたときの場所。線を描く所は、動画を撮ったときの場所）
  // touch：ペン先が画面に付いている間（線を描く・ボタンを押す）。ほかの間は、少し浮かせる。ink：そのうち、赤い線を描いている間
  const PARTS = [
    {
      end: 18, full: 2.4, sent: 11, steps: [0, 2.9, 10.4, 12.3], first: ['撮る', 'camera'], write: '書く',
      picture: 'img/sent-shot.webp', memo: '1. ボタンを大きく\n2. もっと明るく', reply: '「いすを見る」のボタンを大きくして、部屋の写真を明るくしました。',
      asked: '家具の店のトップページを作って', answered: 'localhost:3000 に作りました。', file: 'Hero.tsx を直す',
      taps: [[1.6, 94, 30], [2.9, 730, 30], [6.2, 488, 551], [9.7, 976, 453], [10.6, 1144, 788]],
      touch: [[1.55, 1.75], [2.85, 3.05], [3.6, 4.46], [6.15, 6.35], [6.9, 8.05], [9.65, 9.85], [10.55, 10.75]],
      ink: [[3.6, 4.46], [6.9, 8.05]],
      way: [
        [0.3, 1240, 700], [1.55, 94, 30], [1.8, 94, 30], [2.4, 420, 300], [2.85, 730, 30], [3.1, 730, 30],
        [3.6, 115, 438], [3.64, 133, 437], [3.68, 151, 438], [3.72, 167, 441], [3.76, 180, 446], [3.8, 192, 453],
        [3.83, 199, 461], [3.87, 203, 470], [3.91, 200, 479], [3.95, 192, 488], [3.99, 177, 494], [4.03, 160, 498],
        [4.07, 141, 498], [4.11, 123, 496], [4.15, 108, 492], [4.19, 95, 486], [4.23, 85, 478], [4.27, 79, 470],
        [4.3, 78, 460], [4.34, 83, 451], [4.38, 95, 442], [4.42, 111, 437], [4.46, 130, 435], [5, 560, 660],
        [5.6, 560, 660], [6.15, 488, 551], [6.4, 488, 551], [6.9, 713, 309], [6.95, 773, 295], [7, 838, 292],
        [7.06, 899, 299], [7.11, 954, 313], [7.16, 1000, 333], [7.21, 1036, 359], [7.27, 1061, 389],
        [7.32, 1069, 422], [7.37, 1056, 456], [7.42, 1021, 487], [7.47, 968, 509], [7.53, 904, 521], [7.58, 838, 521],
        [7.63, 776, 511], [7.68, 722, 495], [7.73, 677, 472], [7.79, 643, 444], [7.84, 622, 412], [7.89, 620, 377],
        [7.94, 640, 342], [8, 682, 313], [8.05, 741, 293], [8.6, 1040, 640], [9.1, 1040, 640], [9.65, 976, 453],
        [9.9, 976, 453], [10.55, 1144, 788], [10.8, 1144, 788], [11.4, 1240, 700],
      ],
    },
    {
      end: 27.5, full: 5.8, sent: 18.5, steps: [0, 6.4, 17.9, 19.8], first: ['録画', 'video'], write: '書く',
      picture: 'img/sent-rec.webp', memo: '1. 小さくはずむ\n2. ここに題名', reply: '3 つのコマのとおりに直しました。',
      asked: 'いすの CM を 15 秒で作って', answered: 'CM を作りました。', file: 'chair_cm.py を直す', read: '送られた 3 つのコマを見る',
      taps: [[1.8, 142, 30], [4.9, 142, 30], [9.1, 682, 30], [13.2, 1061, 423], [17.3, 812, 286], [18.1, 1144, 788]],
      touch: [[1.75, 1.95], [4.85, 5.05], [6.6, 7.35], [7.9, 8.54], [9.05, 9.25], [9.7, 10.36], [10.9, 11.76], [13.15, 13.35], [13.9, 14.56], [15.1, 15.96], [17.25, 17.45], [18.05, 18.25]],
      ink: [[7.9, 8.54], [10.9, 11.76], [15.1, 15.96]],
      way: [
        [0.3, 1240, 700], [1.75, 142, 30], [2, 142, 30], [2.6, 1130, 430], [4.3, 1130, 430], [4.85, 142, 30],
        [5.1, 142, 30], [5.7, 300, 480], [6.05, 300, 480], [6.6, 174, 716], [6.65, 179, 716], [6.7, 188, 716],
        [6.75, 199, 716], [6.8, 212, 716], [6.85, 227, 716], [6.9, 242, 716], [6.95, 258, 716], [7, 275, 716],
        [7.05, 290, 716], [7.1, 305, 716], [7.15, 318, 716], [7.2, 329, 716], [7.25, 338, 716], [7.3, 343, 716],
        [7.35, 345, 716], [7.9, 345, 262], [7.96, 383, 231], [8.02, 420, 209], [8.07, 456, 196], [8.13, 491, 190],
        [8.19, 524, 194], [8.25, 555, 206], [8.31, 586, 226], [8.37, 615, 255], [8.43, 643, 292], [8.48, 669, 338],
        [8.54, 694, 392], [9.05, 682, 30], [9.3, 682, 30], [9.7, 347, 716], [9.74, 352, 716], [9.79, 360, 716],
        [9.83, 371, 716], [9.88, 383, 716], [9.92, 397, 716], [9.96, 412, 716], [10.01, 428, 716], [10.05, 443, 716],
        [10.09, 458, 716], [10.14, 472, 716], [10.18, 484, 716], [10.22, 495, 716], [10.27, 503, 716],
        [10.31, 508, 716], [10.36, 510, 716], [10.9, 653, 294], [10.94, 683, 289], [10.98, 712, 292],
        [11.02, 738, 303], [11.06, 760, 319], [11.1, 778, 339], [11.13, 791, 363], [11.17, 797, 390],
        [11.21, 793, 419], [11.25, 779, 445], [11.29, 756, 465], [11.33, 726, 476], [11.37, 696, 477],
        [11.41, 667, 470], [11.45, 642, 457], [11.49, 620, 439], [11.53, 604, 416], [11.57, 594, 390],
        [11.6, 592, 360], [11.64, 601, 332], [11.68, 620, 307], [11.72, 648, 290], [11.76, 679, 283],
        [12.2, 1030, 600], [12.6, 1030, 600], [13.15, 1061, 423], [13.4, 1061, 423], [13.9, 512, 716],
        [13.94, 520, 716], [13.99, 531, 716], [14.03, 545, 716], [14.07, 562, 716], [14.12, 581, 716],
        [14.16, 602, 716], [14.21, 622, 716], [14.25, 644, 716], [14.29, 664, 716], [14.34, 683, 716],
        [14.38, 700, 716], [14.43, 714, 716], [14.47, 725, 716], [14.51, 732, 716], [14.56, 735, 716],
        [15.1, 383, 165], [15.14, 408, 158], [15.18, 436, 156], [15.22, 462, 160], [15.26, 486, 167],
        [15.3, 505, 178], [15.33, 521, 191], [15.37, 531, 206], [15.41, 535, 224], [15.45, 529, 242],
        [15.49, 515, 257], [15.53, 492, 269], [15.57, 464, 275], [15.61, 436, 275], [15.65, 410, 270],
        [15.69, 386, 261], [15.73, 367, 250], [15.77, 352, 235], [15.8, 344, 219], [15.84, 343, 200],
        [15.88, 351, 183], [15.92, 369, 167], [15.96, 394, 157], [16.4, 860, 500], [16.7, 860, 500],
        [17.25, 812, 286], [17.5, 812, 286], [18.05, 1144, 788], [18.3, 1144, 788], [18.9, 1240, 700],
      ],
    },
    {
      end: 20, full: 2.4, sent: 12.2, steps: [0, 2.9, 11.6, 13.5], first: ['撮る', 'camera'], write: '動かす',
      picture: 'img/sent-move.webp', memo: 'カゴに入れたらこの動きで', reply: 'いすが、なぞったとおりにカゴへ飛びます。',
      asked: '家具の店のトップページを作って', answered: 'localhost:3000 に作りました。', file: 'Cart.tsx を直す',
      taps: [[1.6, 94, 30], [2.9, 778, 30], [11.8, 1144, 788]],
      touch: [[1.55, 1.75], [2.85, 3.05], [3.6, 4.65], [5.5, 7.5], [11.75, 11.95]],
      ink: [],
      way: [
        [0.3, 1240, 700], [1.55, 94, 30], [1.8, 94, 30], [2.4, 420, 300], [2.85, 778, 30], [3.1, 778, 30],
        [3.6, 228, 442], [3.65, 249, 437], [3.7, 269, 440], [3.74, 287, 448], [3.79, 303, 460], [3.84, 315, 475],
        [3.89, 324, 493], [3.93, 328, 514], [3.98, 325, 536], [4.03, 316, 556], [4.08, 299, 571], [4.13, 279, 580],
        [4.17, 258, 581], [4.22, 238, 575], [4.27, 220, 565], [4.32, 206, 551], [4.37, 194, 534], [4.41, 187, 514],
        [4.46, 186, 492], [4.51, 192, 470], [4.56, 206, 451], [4.6, 224, 438], [4.65, 246, 433], [5.5, 258, 508],
        [5.55, 259, 506], [5.6, 262, 502], [5.65, 268, 494], [5.7, 275, 483], [5.75, 284, 470], [5.8, 295, 456],
        [5.85, 308, 439], [5.9, 323, 421], [5.95, 339, 402], [6, 356, 382], [6.05, 376, 361], [6.1, 396, 340],
        [6.15, 418, 320], [6.2, 441, 300], [6.25, 465, 280], [6.3, 491, 262], [6.35, 517, 244], [6.4, 544, 228],
        [6.45, 572, 213], [6.5, 600, 199], [6.55, 629, 187], [6.6, 659, 177], [6.65, 688, 168], [6.7, 717, 161],
        [6.75, 747, 156], [6.8, 775, 152], [6.85, 804, 149], [6.9, 831, 148], [6.95, 858, 148], [7, 883, 148],
        [7.05, 907, 150], [7.1, 929, 152], [7.15, 950, 155], [7.2, 968, 158], [7.25, 984, 161], [7.3, 998, 163],
        [7.35, 1009, 166], [7.4, 1017, 167], [7.45, 1022, 169], [7.5, 1024, 169], [8.3, 1090, 560], [11.2, 1090, 560],
        [11.75, 1144, 788], [12, 1144, 788], [12.6, 1240, 700],
      ],
    },
  ];
  const starts = PARTS.map((_, i) => PARTS.slice(0, i).reduce((sum, part) => sum + part.end, 0));
  const FLASH = 1.7; // 撮った瞬間
  const RECORD = [1.85, 4.9]; // 録画している間
  const FIXED = 3.6; // AI が直し終わるまで（送ってから）。その前に、チャットを読む間をとる
  const FLY = [4.3, 6.3]; // いすがカゴへ飛ぶ間（送ってから）
  const FLY_WAY = [[209, 653], [683, 106], [1413, 123]]; // 飛ぶ道。iPad でなぞった道と同じ形（PC の画面を 1480×900 としたとき）
  const PEN_LONG = 672; // ペンの絵の長さ
  const ELBOW = [1500, 1750]; // 書く人のひじ。画面の右下の、手前にある

  const between = (t, [from, to]) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  const on = (id, yes) => $(id).classList.toggle('on', yes);
  const label = (node, text, icon) => { setText(node.lastElementChild, text); node.firstElementChild.className = `ms-icon ms-icon--${icon} ms-icon--s`; };
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

  function penAt({ way }, t) {
    const next = way.findIndex((w) => w[0] > t);
    if (next < 1) return (next === 0 ? way[0] : way.at(-1)).slice(1);
    const [a, b] = [way[next - 1], way[next]];
    let x = between(t, [a[0], b[0]]);
    if (b[0] - a[0] > 0.2) x = x * x * (3 - 2 * x); // 長く動くときは、なめらかに
    return [a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
  }

  // 手で持っているような傾き。返すのは、ペン先からペンの後ろまでの向きと長さ（真上から見た形）。
  function leanAt(part, time, [x, y]) {
    // ひじから先の向きで、もとの傾きが決まる
    const arm = Math.atan2(ELBOW[1] - y, ELBOW[0] - x) - 0.5;
    // 手はペン先より先に動くので、進む向きへ傾く。前後 0.24 秒の動きをならして、がくがくさせない
    let [vx, vy, sum] = [0, 0, 0];
    for (let d = -0.24; d < 0.25; d += 0.04) {
      const weight = Math.exp(-((d / 0.12) ** 2));
      const [px, py] = penAt(part, time + d);
      vx += weight * d * px;
      vy += weight * d * py;
      sum += weight * d * d;
    }
    const speed = Math.hypot(vx, vy) / sum;
    const push = (0.35 / (1 + (0.35 * speed) / 220)) / sum;
    const [tx, ty] = [430 * Math.cos(arm) + vx * push, 430 * Math.sin(arm) + vy * push];
    return [tx, ty, Math.min(640, Math.max(240, Math.hypot(tx, ty)))];
  }

  function movePen(part, time) {
    const tip = penAt(part, time);
    const [tx, ty, long] = leanAt(part, time, tip);
    const away = Math.min(1, ...part.touch.map(([from, to]) => Math.max(from - time, time - to, 0) / 0.3));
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
  function drawWet(part, time) {
    const LATE = 0.16;
    const line = part.ink.find(([from, to]) => time > from && time < to + LATE);
    const points = [];
    if (line) for (let t = Math.max(line[0], time - LATE), to = Math.min(line[1], time); t < to; t += 0.01) points.push(penAt(part, t));
    if (line && time < line[1]) points.push(penAt(part, time));
    $('wet').setAttribute('points', points.map((p) => p.map((v) => v.toFixed(1)).join()).join(' '));
  }

  // 直した後の、いすがカゴへ飛ぶ動き
  function fly(t) {
    const x = between(t, FLY);
    const go = x * x * (3 - 2 * x);
    const back = 1 - go;
    const at = (k) => back * back * FLY_WAY[0][k] + 2 * back * go * FLY_WAY[1][k] + go * go * FLY_WAY[2][k];
    $('fly').style.left = `${(at(0) / 14.8).toFixed(2)}%`;
    $('fly').style.top = `${(at(1) / 9).toFixed(2)}%`;
    $('fly').style.scale = 1 - 0.7 * between(go, [0.85, 1]);
    $('fly').style.opacity = x > 0 && x < 1 ? 1 : 0;
    $('cart').style.opacity = x === 1 ? 1 : 0;
  }

  function show(time) {
    const index = starts.findLastIndex((from) => time >= from);
    const part = PARTS[index];
    const t = time - starts[index];

    movePen(part, t);
    drawWet(part, t);
    $('pen').style.opacity = Math.min(between(t, [0.3, 0.6]), 1 - between(t, [part.sent, part.sent + 0.3]));
    const tap = part.taps.find(([at]) => t >= at && t < at + 0.45);
    $('tap').style.opacity = tap ? 0.5 * (1 - between(t, [tap[0], tap[0] + 0.45])) : 0;
    if (tap) {
      $('tap').setAttribute('cx', tap[1]);
      $('tap').setAttribute('cy', tap[2]);
    }

    demo.classList.toggle('half', t < part.full); // PC の画面も見せながら、撮る
    demo.classList.toggle('pc-view', t >= part.sent);
    $('window').classList.toggle('flash', index !== 1 && t >= FLASH && t < FLASH + 0.12);
    $('window').classList.toggle('rec', index === 1 && t >= RECORD[0] && t < RECORD[1]);
    const fixed = t >= part.sent + FIXED;
    demo.classList.toggle('fixed', fixed);
    on('site-after', index === 0 && fixed);
    on('move', index === 2);
    fly(index === 2 ? t - part.sent : 0);
    setText($('state'), fixed ? '直した後' : '直す前');
    on('clip', index === 1);
    if (index === 1 && fixed && !$('clip-after').classList.contains('on')) $('clip-after').currentTime = 0; // 直した動きを、はじめから見せる
    on('clip-after', index === 1 && fixed);
    on('mine', t >= part.sent + 0.6);
    on('work', t >= part.sent + 1);
    setText($('read').lastElementChild, part.read ?? '送られた絵を見る');
    $('read').classList.toggle('ok', t >= part.sent + 2);
    $('fix').classList.toggle('ok', fixed);
    on('done', t >= part.sent + FIXED + 0.3);
    if ($('sent').getAttribute('src') !== part.picture) $('sent').src = part.picture;
    for (const [id, text] of [['memo', part.memo], ['done', part.reply], ['asked', part.asked], ['answered', part.answered], ['file', part.file]]) setText($(id), text);

    tabs.forEach((tab, i) => tab.setAttribute('aria-selected', String(i === index)));
    label(steps[0], ...part.first);
    setText(steps[1].lastElementChild, part.write);
    const now = part.steps.findLastIndex((at) => t >= at);
    steps.forEach((step, i) => step.classList.toggle('now', i === now));
  }

  const STILL = 9.3; // 動かさないときに見せる所
  const clips = [...document.querySelectorAll('.cards video')];
  const screens = [$('clip'), $('clip-after')];
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  let frame = 0;

  function tick() {
    show(film.currentTime);
    frame = requestAnimationFrame(tick);
  }

  // 動画は、全部受け取ってから見せる。置き場（Cloudflare Pages）は動画を少しずつ渡せないので、そのままだと iPad や iPhone の Safari で動かないことがある
  async function load(video) {
    if (video.dataset.asked) return;
    video.dataset.asked = '1';
    try {
      const answer = await fetch(video.dataset.src);
      if (!answer.ok) throw new Error(answer.status);
      const file = URL.createObjectURL(await answer.blob());
      const at = video.currentTime; // 受け取る前に選んだ所から始める
      video.src = file;
      video.currentTime = at;
      update();
    } catch {
      delete video.dataset.asked; // 受け取れないときは、止まった絵のまま。次に見えたときに、もう一度ためす
    }
  }

  const run = (video, yes) => {
    if (!video.src) return; // まだ受け取っていない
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
      if (isIntersecting) for (const video of target === demo ? [film, ...screens] : [target]) load(video);
      if (target === demo) seen = isIntersecting;
      else if (isIntersecting) target.dataset.seen = '1';
      else delete target.dataset.seen;
    }
    update();
  }, { threshold: 0.25 });

  button.addEventListener('click', () => setPlaying(!playing));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    film.currentTime = starts[i];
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
