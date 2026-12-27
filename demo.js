// 紹介ページの動く見本。時計を進めて、その時刻の絵を出す（外とのやりとりはしない）。
(() => {
  const $ = (id) => document.getElementById(id);
  const demo = $('demo');
  const inks = [$('ink-button'), $('ink-bread')];
  const words = $('memo-text').textContent;
  const steps = [...$('steps').children];
  const button = $('play');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // 時刻はすべて秒
  const SHOOT = 1.4; // カメラで撮る
  const DRAW = [[2.6, 3.6], [4.1, 5.3]]; // 丸を描く
  const TYPE = [5.7, 8.2]; // メモを打つ
  const TAPS = [[SHOOT, 1116, 410], [9, 1144, 788]]; // 撮る・送るのボタン（iPad の画面の中の位置）
  const STEPS = [0, 1.9, 8.4, 10.9];
  const STILL = 8.3; // 動かさないときに見せる所
  const END = 18;

  const between = (t, [from, to]) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  const smooth = (x) => x * x * (3 - 2 * x);
  const on = (id, yes) => $(id).classList.toggle('on', yes);
  const along = (path, x) => path.getPointAtLength(path.getTotalLength() * x);

  // ペンの通り道：時刻と場所。間はなめらかにつなぐ。
  const spot = (path, x) => { const p = along(path, x); return [p.x, p.y]; };
  const WAY = [
    [1.8, 1240, 700],
    [DRAW[0][0], ...spot(inks[0], 0)], [DRAW[0][1], ...spot(inks[0], 1)],
    [DRAW[1][0], ...spot(inks[1], 0)], [DRAW[1][1], ...spot(inks[1], 1)],
    [5.7, 980, 660], [8.4, 980, 660], [8.9, 1144, 788], [9.2, 1144, 788], [9.8, 1240, 700],
  ];

  function penAt(t) {
    const drawing = DRAW.findIndex((d) => t >= d[0] && t <= d[1]);
    if (drawing >= 0) return spot(inks[drawing], smooth(between(t, DRAW[drawing])));
    const next = WAY.findIndex((w) => w[0] > t);
    if (next < 1) return (next === 0 ? WAY[0] : WAY.at(-1)).slice(1);
    const [a, b] = [WAY[next - 1], WAY[next]];
    const x = smooth(between(t, [a[0], b[0]]));
    return [a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x];
  }

  function show(t) {
    $('camera').style.opacity = t < SHOOT + 0.15 ? 1 : 0;
    $('view').style.transform = `scale(${(1.12 - 0.09 * smooth(between(t, [0, SHOOT]))).toFixed(4)})`;
    $('flash').style.opacity = t < SHOOT + 0.05 ? 0 : 1 - between(t, [SHOOT + 0.15, SHOOT + 0.5]);
    inks.forEach((path, i) => {
      const x = smooth(between(t, DRAW[i]));
      path.style.strokeDashoffset = 1 - x;
      path.style.opacity = x > 0 ? 1 : 0;
    });
    $('memo').style.opacity = t >= TYPE[0] ? 1 : 0;
    $('memo-text').textContent = words.slice(0, Math.round(words.length * between(t, TYPE)));

    const [x, y] = penAt(t);
    $('pen').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(38)`);
    $('pen').style.opacity = Math.min(between(t, [1.8, 2.1]), 1 - between(t, [9.4, 9.7]));
    const tap = TAPS.find(([at]) => t >= at && t < at + 0.45);
    $('tap').style.opacity = tap ? 0.5 * (1 - between(t, [tap[0], tap[0] + 0.45])) : 0;
    if (tap) {
      $('tap').setAttribute('cx', tap[1]);
      $('tap').setAttribute('cy', tap[2]);
    }

    demo.classList.toggle('pc-view', t >= 9.4 && t < END - 0.7);
    on('mine', t >= 10.1);
    on('work', t >= 10.9 && t < 12.6);
    on('after', t >= 12.4);
    on('done', t >= 12.7);
    const now = STEPS.findLastIndex((at) => t >= at);
    steps.forEach((step, i) => step.classList.toggle('now', i === now));
  }

  let time = 0;
  let last = 0;
  let playing = !calm.matches;
  let seen = false;
  let frame = 0;

  function tick(clock) {
    time = (time + Math.min(0.1, (clock - last) / 1000)) % END;
    last = clock;
    show(time);
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    button.textContent = playing ? '止める' : '動かす';
    if (playing && seen) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    for (const video of videos) {
      if (playing && video.dataset.seen) video.play().catch(() => {});
      else video.pause();
    }
  }

  // 見えているときだけ動かす
  const videos = [...document.querySelectorAll('.clip video')];
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (target === demo) seen = isIntersecting;
      else if (isIntersecting) target.dataset.seen = '1';
      else delete target.dataset.seen;
    }
    update();
  }, { threshold: 0.25 });

  button.addEventListener('click', () => {
    playing = !playing;
    update();
  });
  if (!playing) time = STILL;
  show(time);
  demo.classList.add('ready');
  button.hidden = false;
  for (const target of [demo, ...videos]) watcher.observe(target);

  // 見た目を確かめるとき用：アドレスに ?t=秒 をつけると、その所で止まる
  const fixed = Number(new URLSearchParams(location.search).get('t'));
  if (fixed) {
    playing = false;
    time = fixed;
    show(time);
    update();
  }
})();
