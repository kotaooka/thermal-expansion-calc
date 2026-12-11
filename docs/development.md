# 開発者向け情報（thermal-expansion-calc）

利用者向けの説明は [README.md](../README.md)、仕様は [SPEC.md](../SPEC.md) にあります。

## ファイル構成

```
index.html             画面（スタイルを含む）。日本語版
en/index.html          英語版の画面。tools/make-en.js が index.html と i18n/en.json から作る（手で直さない）
i18n/en.json           英語の訳（日本語の文 → 英語の文の辞書）
js/i18n.js             画面の文を <html lang> に合わせて訳す I18N.t()。{0} などに値を差し込む
js/i18n-en.js          英語の辞書（window.I18N_EN）。tools/make-en.js が作る（手で直さない）
js/materials.js        材料の線膨張係数と出典（資料名・URL・温度範囲）。Node でも読み込み可
js/thermal.js          計算（20℃換算、寸法変化、ずれの幅、図の帯、入力の読み取りと検査）。Node でも読み込み可
js/app.js              画面処理（入力、主な結果、計算の内訳、図、注意、コピー、テーマ、入力の保存、Service Worker の登録）
sw.js                  オフライン用のキャッシュ処理（Service Worker）
manifest.webmanifest   アプリとして追加するための設定
en/manifest.webmanifest 英語版をアプリとして追加するための設定。tools/make-en.js が manifest.webmanifest と i18n/en.json から作る（手で直さない）
og.png / og-en.png     SNS 共有用の画像（tools/make_og.py で作る。英語は --en）
README.en.md           英語の README
icons/                 アプリアイコン（tools/make_icons.py で作る）
docs/screenshots/      README 用のスクリーンショット（tools/screenshots.py で撮る）
tests/test.js          検算テスト
tests/make_expected.py 独立した実装（Python の decimal で 50 桁）で期待値 tests/expected.json を作る
scripts/               漏れの検査（check-leaks.py）と画面の自動検査（check-web.mjs）
design/                合意したデザイン案とアイコン案
.github/workflows/     push 時の自動テストとセキュリティ検査
```

## 単位

- 寸法は mm、変化量・ずれは画面では µm（計算の中は mm）
- 線膨張係数は ×10⁻⁶/K で持つ（`alpha: 23.8` は 23.8×10⁻⁶/K）
- 係数のばらつきは ±%、温度の誤差は ±℃

## 実装のメモ

- 変化量は、寸法どうしの引き算（L₂ − L）で出すと桁落ちするので、式を変形して直接出す（変化量 = L₂₀·α·(T₂ − T₁)。求めたい温度が 20℃ のときは20℃への補正量になる）
- 入力は全角の数字・小数点・マイナス（−・－・ー）も読む（`Thermal.parseNum`）
- 材料の係数を書き換えると、材料は「任意の値」に変わる
- 最初の表示：JS が届く前から最終の高さを取り、開いた直後に画面がずれないようにしている。`index.html` の `#kpis`・`#to20`・`#range-why`・`#src`・`#plot`（図の SVG）・`#legend`・`#msgs`・`#res`・`#notes` と入力欄の値には、保存した入力が無いとき（例の値）に JS が入れる中身をそのまま書いてあり、JS は同じ中身で置き換える。例の値・画面の出し方・材料の出典を変えたら、保存した入力を消して開いたページのこれらの要素を `index.html` に写し、新しい日本語の文を `i18n/en.json` に足す（違っていれば `node tools/check-en.js` が知らせる）

## コードの根拠

| 箇所 | 根拠 |
|---|---|
| 基準の温度 20℃ | JIS B 0680（ISO 1）の標準基準温度 |
| L(T) = L₂₀ × (1 + α(T − 20)) | NIST の T. Doiron「Uncertainties Related to Thermal Expansion in Dimensional Metrology」（NCSLI 2006）の式 (3) |
| 係数の値 | `js/materials.js` の各 `src`（資料名・URL・温度範囲） |
| ずれの幅の「最大」（和）と「二乗和」 | このツールで決めた見積もり方。「二乗和」は誤差を互いに独立とみなすときの合成（GUM の考え方）で、「最大」は向きがそろったときの上限。どちらも標準不確かさではなく、入れた ± の幅をそのまま足し合わせたもの |
| 温度の誤差は部品の温度にだけかける | このツールで決めた扱い（v1.3.0）。求めたい温度は利用者が決める値なので誤差なしとする。v1.2.5 までの「温度による寸法変化」は、2 つの温度の両方に誤差があるとして √2 倍していた |
| 前の版の保存した入力の `mode` | v1.2.5 までは `mode`（`to20` / `change`）を保存していた。読み込むとき、`change` 以外なら求めたい温度 `T2` を 20 にし、`mode` を消す（`js/app.js`） |
| 20℃から50℃を超えたら注意 | このツールで決めた目安。資料の係数の多くが 0〜100℃ 程度の平均であることから |
| 入力の上限（寸法 1000000 mm 未満、係数 1000×10⁻⁶/K 未満、温度・最小温度・最大温度 10000℃ 未満、最小温度と最大温度の差 0.01℃ 以上） | 計算できない値（1 + αΔT ≤ 0 や無限大）と、図が描けない範囲を防ぐための、このツールの上限。この上限の中では 1 + αΔT ≥ 0.7 になる |

## 材料を足すとき

- 値は、メーカーのカタログ・業界団体・規格・公的機関の資料から取る。資料名・URL・温度範囲を `src` に書く。公式の資料で確かめられない値は載せない
- 足したら README の「計算の定義」の材料の表を直し、規格の照合役のエージェントに出典と突き合わせてもらう

## 更新して公開するとき

- GitHub Pages は main ブランチのルートを公開しています
- 公開しているファイルを変えたら `sw.js` の `VERSION` を上げる。新しいファイルは `ASSETS` に足す

## 英語版

- 画面の文を変えたら、`i18n/en.json` に訳を足して `node tools/make-en.js` を実行する。訳が無い文があると、一覧を出して終了コード 1 で止まる
- `js/` の画面の文は `t('日本語の文')` で囲む。値は `t('{0}℃のときの寸法', x)` のように `{0}` で差し込む（テンプレート文字列に日本語を直接書かない）
- 英語は数値と単位の間を空け（`20 °C`）、生成のときに改行しない空白（U+00A0）に置き換える
- `node tests/test.js` が、訳の漏れ・使っていない訳・生成したファイルの食い違い・英語版に残った日本語・`{0}` の不一致を確かめる
- 画面の動作は `node tools/check-en.js`（Playwright）で確かめる。日本語版と英語版に同じ入力を入れて数値が一致すること、前の版の保存した入力の読み込み・「20℃にする」・全部の材料 × 求めたい温度 2 つ・不正な入力・ボタンのあとで英語版に日本語が残らないこと、言語のリンク。また、JS を 400 ms 遅らせて開いたときの画面のずれ（CLS）が日英 × 390・1280 px で 0.02 以下であることと、HTML に書いた最初の表示が JS の入れる中身と同じであること（「実装のメモ」の「最初の表示」）

## テスト

```
node tests/test.js    # 不一致があれば終了コード 1
```

期待値を作り直すとき（計算の条件を足したときだけ）：

```
python tests/make_expected.py
```

## 画像を作り直すとき

Python 3.11 以上で、`pip install playwright pillow` と `python -m playwright install chromium` を済ませておく。

```
python tools/make_icons.py            # icons/
python tools/make_og.py               # og.png（BIZ UDPゴシックの TTF のフォルダを引数で指定できる）
python tools/make_og.py --en          # og-en.png
python tools/screenshots.py fonts     # docs/screenshots/（英語版の en-*.png も撮る。fonts は @fontsource の字体を置いたフォルダ）
```

`fonts/` は `npm pack @fontsource/biz-udpgothic @fontsource/ibm-plex-mono` を展開して置く（git には入れない）。
