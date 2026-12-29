# MarkSend の紹介サイト

この枝（`site`）は、紹介サイトだけです。Cloudflare Pages が、この枝を https://marksend.pages.dev/ に出します（組み立ては無し）。

QR コードの「開く」ページ・`ai/`・`privacy/` は `main` の枝にあり、https://umakoko.github.io/marksend-connect/ のままです。アプリがこの住所を使っているので、動かしません。

- `img/` の iPad の画面は、本物のアプリを試し用のデータで動かして撮ったものです。写っている店・部屋・家具・動画・3D モデルは、Blender で見本として作ったものです（部屋の光は、Blender に付いているものを使いました。外の写真は使っていません）。
- 見た目は、アプリのデザインシステム（`src/web/design.css`）のとおりです。`design.css` は、そこから使う分だけを写したものなので、直接は直しません。このサイトだけの見た目は `style.css` に書きます。
- 一番上の動く見本は `demo.js` が動かします。アドレスに `?t=8` のように秒をつけると、その所で止まります。
- Cloudflare Pages は動画を少しずつ渡せないので、`demo.js` が全部受け取ってから見せます。動画は `data-src` に書きます。
- 入手先ができたら、`index.html` の「公開準備中」を直します。
- 住所が変わったら、`index.html`・`sitemap.xml`・`robots.txt` の `marksend.pages.dev` を直します。中身を変えたら、`sitemap.xml` の日付も直します。
