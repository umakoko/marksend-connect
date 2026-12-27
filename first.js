// 画面が出る前に、QR コードから来たかどうかを見分ける（紹介が一瞬出るのを防ぐ）。中身を確かめるのは page.js。
(() => {
  let kept = '';
  try {
    kept = sessionStorage.getItem('marksend-connect') || '';
  } catch {
    // 読めないときは、リンクだけで見分ける
  }
  if (location.hash.startsWith('#v=') || kept) document.documentElement.classList.add('from-qr');
})();
