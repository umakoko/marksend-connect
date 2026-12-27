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
      picture: 'img/sent-shot.webp', memo: 'ボタンを大きく。パンの写真はもっと明るく', reply: '「予約する」のボタンを大きくして、パンの写真を明るくしました。',
    },
    {
      from: 15, end: 34, first: ['録画', 'video'], taps: [[1.8, 142], [4.9, 142], [12.4, 1144]], full: 5.8, sent: 12.8, steps: [0, 6.4, 12.2, 14.1],
      picture: 'img/sent-rec.webp', memo: 'だんだん低くはずむように', reply: 'はずむたびに低くなるように、ボールの動きを直しました。',
    },
  ];
  const FLASH = 1.7; // 撮った瞬間（1 つめの見本）
  const RECORD = [1.85, 4.9]; // 録画している間（2 つめの見本）
  const PEN = [[0.3, 9.4], [15.3, 28]]; // ペンを出しておく間

  // ペン先の通り道 [時刻, 横, 縦]（iPad の画面を 1180×820 としたときの場所）。線を描く所は、動画を撮ったときの場所。
  const WAY = [
    [0.3, 1240, 700], [1.4, 94, 30], [1.8, 94, 30], [2.6, 420, 500], [3.5, 132, 447], [3.54, 151, 445],
    [3.58, 169, 446], [3.62, 186, 450], [3.67, 200, 455], [3.71, 211, 462], [3.75, 219, 471], [3.79, 223, 481],
    [3.83, 220, 491], [3.88, 211, 501], [3.92, 197, 508], [3.96, 178, 512], [4.0, 159, 512], [4.04, 141, 510],
    [4.08, 125, 505], [4.12, 111, 498], [4.17, 101, 490], [4.21, 95, 481], [4.25, 94, 470], [4.29, 99, 460],
    [4.33, 111, 451], [4.38, 128, 445], [4.42, 148, 443], [4.46, 158, 443], [4.9, 713, 309], [4.95, 773, 295],
    [5.0, 838, 292], [5.05, 899, 299], [5.1, 954, 313], [5.15, 1000, 333], [5.2, 1036, 359], [5.25, 1061, 389],
    [5.3, 1069, 422], [5.35, 1056, 456], [5.4, 1021, 487], [5.45, 968, 509], [5.5, 904, 521], [5.55, 838, 521],
    [5.6, 776, 511], [5.65, 722, 495], [5.7, 677, 472], [5.75, 643, 444], [5.8, 622, 412], [5.85, 620, 377],
    [5.9, 640, 342], [5.95, 682, 313], [6.0, 741, 293], [6.05, 774, 287], [6.3, 1010, 560], [8.1, 1010, 560],
    [8.65, 1144, 788], [8.9, 1144, 788], [9.5, 1240, 700], [15.3, 1240, 700], [16.4, 142, 30], [16.8, 142, 30],
    [17.4, 300, 150], [19.2, 300, 150], [19.7, 142, 30], [20.0, 142, 30], [20.6, 300, 400], [21.8, 174, 716],
    [21.85, 179, 716], [21.9, 187, 716], [21.95, 199, 716], [22.0, 212, 716], [22.05, 229, 716], [22.1, 247, 716],
    [22.15, 266, 716], [22.2, 288, 716], [22.25, 310, 716], [22.3, 333, 716], [22.35, 357, 716], [22.4, 381, 716],
    [22.45, 405, 716], [22.5, 429, 716], [22.55, 452, 716], [22.6, 474, 716], [22.65, 496, 716], [22.7, 515, 716],
    [22.75, 533, 716], [22.8, 550, 716], [22.85, 563, 716], [22.9, 575, 716], [22.95, 583, 716], [23.0, 588, 716],
    [23.05, 590, 716], [23.5, 256, 523], [23.55, 278, 441], [23.6, 301, 378], [23.65, 323, 333], [23.7, 346, 306],
    [23.75, 368, 296], [23.8, 391, 306], [23.85, 413, 333], [23.9, 436, 378], [23.95, 458, 441], [24.0, 481, 523],
    [24.05, 481, 523], [24.15, 481, 523], [24.2, 503, 470], [24.24, 526, 429], [24.29, 548, 400], [24.33, 571, 382],
    [24.38, 593, 376], [24.42, 616, 382], [24.47, 638, 400], [24.52, 661, 429], [24.56, 683, 470], [24.61, 706, 523],
    [24.65, 706, 523], [24.75, 706, 523], [24.79, 728, 498], [24.82, 751, 479], [24.86, 773, 465], [24.9, 796, 457],
    [24.94, 818, 454], [24.98, 841, 457], [25.01, 863, 465], [25.05, 886, 479], [25.09, 908, 498], [25.12, 931, 523],
    [25.16, 931, 523], [25.5, 1030, 560], [26.8, 1030, 560], [27.35, 1144, 788], [27.6, 1144, 788], [28.2, 1240, 700],
  ];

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

  function show(time) {
    const index = time < PARTS[1].from ? 0 : 1;
    const part = PARTS[index];
    const t = time - part.from;

    const [x, y] = penAt(time);
    const shown = PEN[index];
    $('pen').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(38)`);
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
    on('ball', index === 1);
    on('ball-after', index === 1 && fixed);
    on('mine', t >= part.sent + 0.6);
    on('work', t >= part.sent + 1.3 && t < part.sent + 2.9);
    on('done', t >= part.sent + 3);
    if ($('sent').getAttribute('src') !== part.picture) $('sent').src = part.picture;
    setText($('memo'), part.memo);
    setText($('done'), part.reply);

    tabs.forEach((tab, i) => tab.setAttribute('aria-selected', String(i === index)));
    label(steps[0], ...part.first);
    const now = part.steps.findLastIndex((at) => t >= at);
    steps.forEach((step, i) => step.classList.toggle('now', i === now));
  }

  const STILL = 8.4; // 動かさないときに見せる所
  const clips = [...document.querySelectorAll('.cards video')];
  const balls = [$('ball'), $('ball-after')];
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
    for (const video of [film, ...balls]) run(video, playing && seen);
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
