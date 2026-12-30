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
  // touch：ペン先が画面に付いている間（線を描く・ボタンを押す）。ほかの間は、少し浮かせる。ink：そのうち、線を描いている間（'red' は赤いペン。ほかは、囲むときの青い線）
  const PARTS = [
    {
      end: 18.5, full: 2.4, sent: 11, steps: [0, 2.9, 10.4, 12.3], first: ['撮る', 'camera'], write: '書く',
      picture: 'img/sent-shot.webp', memo: '1. ボタンを大きく\n2. 湯気を出す', reply: '「席を予約する」のボタンを大きくして、コーヒーに湯気を付けました。',
      asked: '喫茶店のサイトを作って', answered: 'localhost:3000 に作りました。', file: 'Hero.tsx を直す',
      taps: [[1.6, 90, 30], [2.9, 410, 30], [6.2, 459, 681], [9.7, 858, 470], [10.6, 1138, 30]],
      touch: [[1.55, 1.75], [2.85, 3.05], [3.6, 4.46], [6.15, 6.35], [6.9, 8.05], [9.65, 9.85], [10.55, 10.75]],
      ink: [[3.6, 4.46], [6.9, 8.05]],
      way: [
        [0.3, 1240, 700], [1.55, 90, 30], [1.8, 90, 30], [2.4, 420, 300], [2.85, 410, 30], [3.1, 410, 30],
        [3.6, 89, 570], [3.64, 106, 569], [3.68, 124, 570], [3.72, 139, 573], [3.76, 152, 578], [3.8, 163, 584],
        [3.83, 170, 591], [3.87, 174, 599], [3.91, 171, 608], [3.95, 163, 616], [3.99, 149, 622], [4.03, 132, 626],
        [4.07, 114, 626], [4.11, 97, 624], [4.15, 82, 620], [4.19, 69, 614], [4.23, 60, 607], [4.27, 54, 599],
        [4.3, 53, 590], [4.34, 58, 582], [4.38, 69, 574], [4.42, 85, 569], [4.46, 104, 567], [5.0, 520, 740],
        [5.6, 520, 740], [6.15, 459, 681], [6.4, 459, 681], [6.9, 648, 336], [6.95, 696, 327], [7.0, 748, 325],
        [7.06, 797, 330], [7.11, 840, 338], [7.16, 877, 351], [7.21, 906, 367], [7.27, 926, 386], [7.32, 932, 407],
        [7.37, 922, 428], [7.42, 894, 447], [7.47, 852, 461], [7.53, 800, 468], [7.58, 747, 468], [7.63, 698, 462],
        [7.68, 655, 452], [7.73, 619, 438], [7.79, 592, 421], [7.84, 575, 400], [7.89, 573, 378], [7.94, 589, 357],
        [8.0, 623, 338], [8.05, 670, 326], [8.6, 1010, 640], [9.1, 1010, 640], [9.65, 858, 470], [9.9, 858, 470],
        [10.55, 1138, 30], [10.8, 1138, 30], [11.4, 1240, 700],
      ],
    },
    {
      end: 29, full: 5.8, sent: 20.3, steps: [0, 6.2, 19.7, 21.6], first: ['録画', 'video'], write: '書く',
      picture: 'img/sent-rec.webp', memo: '1. 矢印の向きに半回転\n2. ここに光を\n3. ここに題名', reply: '3 つのコマのとおりに直しました。',
      asked: '香水の CM を 15 秒で作って', answered: 'CM を作りました。', file: 'perfume_cm.py を直す', read: '送られた 3 つのコマを見る',
      taps: [[1.8, 134, 30], [4.9, 134, 30], [7.5, 392, 86], [9.75, 366, 30], [13.8, 956, 343], [17.9, 940, 300], [18.4, 130, 724], [19.9, 1138, 30]],
      touch: [[1.75, 1.95], [4.85, 5.05], [6.3, 6.96], [7.45, 7.65], [8.05, 8.69], [8.95, 9.22], [9.7, 9.9], [10.35, 11.01], [11.5, 12.46], [13.75, 13.95], [14.45, 15.11], [15.65, 16.56], [17.85, 18.05], [18.35, 18.55], [19.85, 20.05]],
      ink: [[8.05, 8.69, 'red'], [8.95, 9.22, 'red'], [11.5, 12.46], [15.65, 16.56]],
      way: [
        [0.3, 1240, 700], [1.75, 134, 30], [2.0, 134, 30], [2.6, 1130, 430], [4.3, 1130, 430], [4.85, 134, 30],
        [5.1, 134, 30], [5.6, 300, 560], [5.75, 300, 560], [6.3, 171, 788], [6.34, 176, 788], [6.39, 184, 788],
        [6.43, 194, 788], [6.47, 206, 788], [6.52, 220, 788], [6.56, 234, 788], [6.61, 250, 788], [6.65, 264, 788],
        [6.69, 279, 788], [6.74, 293, 788], [6.78, 305, 788], [6.83, 315, 788], [6.87, 323, 788], [6.91, 328, 788],
        [6.96, 330, 788], [7.45, 392, 86], [7.7, 392, 86], [8.05, 462, 452], [8.11, 484, 467], [8.17, 505, 480],
        [8.23, 527, 488], [8.28, 549, 494], [8.34, 570, 497], [8.4, 592, 496], [8.46, 615, 493], [8.52, 637, 486],
        [8.57, 659, 476], [8.63, 682, 462], [8.69, 704, 446], [8.95, 668, 452], [8.98, 680, 449], [9.02, 692, 447],
        [9.05, 704, 446], [9.08, 704, 446], [9.12, 704, 446], [9.15, 704, 456], [9.18, 703, 467], [9.22, 701, 480],
        [9.7, 366, 30], [9.95, 366, 30], [10.35, 333, 788], [10.39, 340, 788], [10.44, 351, 788], [10.48, 366, 788],
        [10.53, 383, 788], [10.57, 403, 788], [10.61, 424, 788], [10.66, 445, 788], [10.7, 466, 788], [10.74, 487, 788],
        [10.79, 507, 788], [10.83, 524, 788], [10.88, 539, 788], [10.92, 550, 788], [10.96, 557, 788],
        [11.01, 560, 788], [11.5, 521, 213], [11.54, 560, 205], [11.59, 600, 210], [11.63, 635, 225], [11.67, 665, 248],
        [11.72, 689, 278], [11.76, 706, 313], [11.8, 714, 354], [11.85, 709, 396], [11.89, 690, 435], [11.93, 658, 465],
        [11.98, 619, 481], [12.02, 578, 483], [12.07, 539, 473], [12.11, 505, 453], [12.15, 476, 426], [12.2, 454, 392],
        [12.24, 441, 353], [12.28, 439, 310], [12.33, 450, 267], [12.37, 476, 231], [12.41, 513, 206],
        [12.46, 555, 196], [12.9, 1040, 600], [13.2, 1040, 600], [13.75, 956, 343], [14.0, 956, 343], [14.45, 563, 788],
        [14.49, 570, 788], [14.54, 582, 788], [14.58, 598, 788], [14.62, 616, 788], [14.67, 636, 788],
        [14.71, 658, 788], [14.76, 680, 788], [14.8, 702, 788], [14.84, 724, 788], [14.89, 744, 788], [14.93, 762, 788],
        [14.97, 778, 788], [15.02, 790, 788], [15.06, 797, 788], [15.11, 800, 788], [15.65, 816, 177],
        [15.69, 850, 169], [15.73, 887, 167], [15.77, 922, 171], [15.82, 953, 180], [15.86, 979, 191], [15.9, 999, 206],
        [15.94, 1013, 223], [15.98, 1018, 242], [16.02, 1011, 261], [16.06, 991, 279], [16.1, 961, 292],
        [16.15, 924, 298], [16.19, 887, 298], [16.23, 852, 293], [16.27, 821, 283], [16.31, 796, 270],
        [16.35, 776, 254], [16.39, 764, 236], [16.43, 763, 216], [16.48, 774, 196], [16.52, 798, 179],
        [16.56, 832, 168], [17.0, 1040, 560], [17.3, 1040, 560], [17.85, 940, 300], [18.1, 940, 300], [18.35, 130, 724],
        [18.6, 130, 724], [18.9, 700, 690], [19.3, 700, 690], [19.85, 1138, 30], [20.1, 1138, 30], [20.7, 1240, 700],
      ],
    },
    {
      end: 23.5, full: 2.4, sent: 14.3, steps: [0, 2.9, 13.7, 15.6], first: ['撮る', 'camera'], write: '動かす',
      picture: 'img/sent-move.webp', memo: 'この道で宙返り', reply: 'プロペラ機が、なぞった道で宙返りします。',
      asked: '毛糸の空のアニメを作って', answered: '毛糸の空.mp4 を作りました。', file: 'sky_anime.py を直す',
      taps: [[1.6, 90, 30], [2.9, 454, 30], [12.5, 64, 724], [13.9, 1138, 30]],
      touch: [[1.55, 1.75], [2.85, 3.05], [3.6, 4.67], [5.5, 8.8], [12.45, 12.65], [13.85, 14.05]],
      ink: [[3.6, 4.67]],
      way: [
        [0.3, 1240, 700], [1.55, 90, 30], [1.8, 90, 30], [2.4, 420, 300], [2.85, 454, 30], [3.1, 454, 30],
        [3.6, 338, 476], [3.63, 355, 481], [3.65, 378, 490], [3.68, 402, 501], [3.71, 425, 508], [3.73, 446, 509],
        [3.76, 466, 507], [3.79, 485, 506], [3.81, 500, 510], [3.84, 512, 522], [3.87, 520, 539], [3.9, 526, 558],
        [3.92, 530, 575], [3.95, 532, 590], [3.98, 531, 603], [4.0, 528, 616], [4.03, 520, 628], [4.06, 506, 639],
        [4.08, 488, 649], [4.11, 468, 658], [4.14, 448, 662], [4.16, 428, 662], [4.19, 408, 659], [4.22, 389, 653],
        [4.24, 374, 646], [4.27, 364, 637], [4.3, 359, 626], [4.32, 354, 614], [4.35, 348, 602], [4.38, 338, 590],
        [4.4, 326, 578], [4.43, 316, 565], [4.46, 309, 552], [4.49, 308, 538], [4.51, 310, 524], [4.54, 314, 511],
        [4.57, 318, 500], [4.59, 321, 491], [4.62, 323, 483], [4.65, 328, 477], [4.67, 338, 476], [5.5, 430, 567],
        [5.55, 445, 567], [5.6, 461, 567], [5.65, 477, 567], [5.7, 494, 567], [5.75, 511, 567], [5.8, 528, 566],
        [5.85, 546, 566], [5.9, 564, 565], [5.95, 583, 564], [6.0, 602, 562], [6.05, 621, 561], [6.1, 640, 559],
        [6.15, 660, 557], [6.2, 680, 555], [6.25, 700, 551], [6.3, 719, 544], [6.35, 736, 533], [6.4, 752, 519],
        [6.45, 765, 502], [6.5, 775, 483], [6.55, 782, 463], [6.6, 785, 441], [6.65, 784, 419], [6.7, 779, 398],
        [6.75, 770, 378], [6.8, 757, 359], [6.85, 742, 344], [6.9, 723, 331], [6.95, 702, 322], [7.0, 680, 317],
        [7.05, 658, 316], [7.1, 636, 319], [7.15, 614, 327], [7.2, 595, 338], [7.25, 578, 353], [7.3, 564, 371],
        [7.35, 553, 391], [7.4, 547, 413], [7.45, 545, 435], [7.5, 546, 457], [7.55, 552, 479], [7.6, 562, 498],
        [7.65, 575, 516], [7.7, 591, 531], [7.75, 610, 543], [7.8, 630, 551], [7.85, 650, 555], [7.9, 672, 556],
        [7.95, 693, 555], [8.0, 713, 554], [8.05, 734, 551], [8.1, 754, 547], [8.15, 773, 542], [8.2, 792, 537],
        [8.25, 810, 530], [8.3, 828, 523], [8.35, 845, 515], [8.4, 861, 506], [8.45, 877, 497], [8.5, 892, 487],
        [8.55, 906, 477], [8.6, 920, 467], [8.65, 932, 456], [8.7, 944, 445], [8.75, 956, 435], [8.8, 967, 424],
        [9.5, 1110, 640], [11.9, 1110, 640], [12.45, 64, 724], [12.7, 64, 724], [12.95, 560, 690], [13.3, 560, 690],
        [13.85, 1138, 30], [14.1, 1138, 30], [14.7, 1240, 700],
      ],
    },
  ];
  const starts = PARTS.map((_, i) => PARTS.slice(0, i).reduce((sum, part) => sum + part.end, 0));
  const FLASH = 1.7; // 撮った瞬間
  const RECORD = [1.85, 4.9]; // 録画している間
  const screens = [...document.querySelectorAll('#window video')];
  const FIXED = 3.6; // AI が直し終わるまで（送ってから）。その前に、チャットを読む間をとる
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

  // 動画の線は、ペン先より少しおくれて出る。その間を同じ色の線でつないで、ペン先と線の先をそろえる
  function drawWet(part, time) {
    const LATE = 0.16;
    const line = part.ink.find(([from, to]) => time > from && time < to + LATE);
    const points = [];
    if (line) for (let t = Math.max(line[0], time - LATE), to = Math.min(line[1], time); t < to; t += 0.01) points.push(penAt(part, t));
    if (line && time < line[1]) points.push(penAt(part, time));
    $('wet').classList.toggle('red', line?.[2] === 'red');
    for (const node of $('wet').children) node.setAttribute('points', points.map((p) => p.map((v) => v.toFixed(1)).join()).join(' '));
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
    setText($('state'), fixed ? '直した後' : '直す前');
    on('clip', index === 1);
    on('sky', index === 2);
    ['site-after', 'clip-after', 'sky-after'].forEach((id, i) => {
      const yes = i === index && fixed;
      if (yes && !$(id).classList.contains('on')) for (const video of screens) if ($(id).contains(video)) video.currentTime = 0; // 直した動きを、はじめから見せる
      on(id, yes);
    });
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
