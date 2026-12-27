// QR コードのリンクの「#」のうしろを読んで、MarkSend のアプリへ渡す。
// 形：#v=1&t=<合言葉>&ca=<証明書の指紋>&a=<アドレス>:<ポート>（a は 1〜4 個）
// リンクに値がないときは、紹介のページになる。
// 「#」のうしろは、ブラウザがサイトへ送らない。このページも、どこへも送らない・外のものを読み込まない。
(() => {
  const $ = (id) => document.getElementById(id);
  const KEEP = 'marksend-connect'; // 開き直しても使えるように、このタブの中だけに置く（タブを閉じると消える）

  // 家のネットワークと Tailscale のアドレスだけ。ほかの場所へ案内するのに使われないようにする。
  function isHome(text) {
    const found = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):(\d{1,5})$/.exec(text);
    if (!found) return false;
    const [a, b, c, d, port] = found.slice(1).map(Number);
    if ([a, b, c, d].some((n) => n > 255) || port < 1 || port > 65535) return false;
    return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }

  function read(text) {
    const values = new URLSearchParams(text);
    const token = values.get('t') || '';
    const ca = values.get('ca') || '';
    const places = values.getAll('a');
    if (values.get('v') !== '1' || !/^[A-Za-z0-9_-]{20,200}$/.test(token) || !/^[0-9a-f]{64}$/.test(ca)) return null;
    if (places.length < 1 || places.length > 4 || !places.every(isHome)) return null;
    return { token, ca, places };
  }

  function show(info) {
    $('ready').hidden = !info;
    $('empty').hidden = Boolean(info);
    if (info) $('open').href = `marksend://connect#v=1&t=${info.token}&ca=${info.ca}${info.places.map((p) => `&a=${p}`).join('')}`;
  }

  function start() {
    const fresh = location.hash.startsWith('#v='); // 「#use」などは、紹介の中の行き先
    let text = location.hash.slice(1);
    try {
      if (fresh) sessionStorage.setItem(KEEP, text);
      else text = sessionStorage.getItem(KEEP) || '';
    } catch {
      // 置けないとき（プライベートブラウズなど）は、開き直すと消えるだけ
    }
    if (fresh) history.replaceState(null, '', location.pathname); // 合言葉を、アドレス欄と履歴に残さない
    document.documentElement.classList.toggle('from-qr', Boolean(text)); // QR コードなしで来たら、紹介を出す（style.css）
    show(read(text));
  }

  // アプリが開けば、このページは隠れる。隠れなければ、入っていないのかもしれない。
  $('open').addEventListener('click', () => {
    $('hint').textContent = '';
    setTimeout(() => {
      if (!document.hidden) $('hint').textContent = 'MarkSend を入れるか、新しくしてください';
    }, 1500);
  });

  addEventListener('hashchange', start);
  start();
})();
