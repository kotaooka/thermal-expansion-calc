# 開発者向け情報（thermal-expansion-calc）

利用者向けの説明は [README.md](../README.md)、仕様は [SPEC.md](../SPEC.md) にあります。

## ファイル構成

```
index.html             画面（スタイルを含む）
js/materials.js        材料の線膨張係数と出典（資料名・URL・温度範囲）。Node でも読み込み可
js/thermal.js          計算（20℃換算、寸法変化、ずれの幅、図の帯、入力の読み取りと検査）。Node でも読み込み可
js/app.js              画面処理（入力、主な結果、計算の内訳、図、注意、コピー、テーマ、入力の保存、Service Worker の登録）
sw.js                  オフライン用のキャッシュ処理（Service Worker）
manifest.webmanifest   アプリとして追加するための設定
og.png                 SNS 共有用の画像（tools/make_og.py で作る）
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

- 補正量・変化量は、寸法どうしの引き算（L₂₀ − L）で出すと桁落ちするので、式を変形して直接出す（補正量 = −L·αΔT / (1 + αΔT)、変化量 = L₂₀·α·(T₂ − T₁)）
- 入力は全角の数字・小数点・マイナス（−・－・ー）も読む（`Thermal.parseNum`）
- 材料の係数を書き換えると、材料は「任意の値」に変わる

## コードの根拠

| 箇所 | 根拠 |
|---|---|
| 基準の温度 20℃ | JIS B 0680（ISO 1）の標準基準温度 |
| L(T) = L₂₀ × (1 + α(T − 20)) | NIST の T. Doiron「Uncertainties Related to Thermal Expansion in Dimensional Metrology」（NCSLI 2006）の式 (3) |
| 係数の値 | `js/materials.js` の各 `src`（資料名・URL・温度範囲） |
| ずれの幅の「最大」（和）と「二乗和」 | このツールで決めた見積もり方。「二乗和」は誤差を互いに独立とみなすときの合成（GUM の考え方）で、「最大」は向きがそろったときの上限。どちらも標準不確かさではなく、入れた ± の幅をそのまま足し合わせたもの |
| 寸法変化で温度の誤差を √2 倍 | このツールで決めた扱い。元の温度と変えた後の温度の誤差を、同じ大きさで互いに独立とみなして二乗和にしたもの |
| 20℃から50℃を超えたら注意 | このツールで決めた目安。資料の係数の多くが 0〜100℃ 程度の平均であることから |
| 入力の上限（寸法 1000000 mm 未満、係数 1000×10⁻⁶/K 未満、温度と図の範囲 10000℃ 未満、図の範囲の幅 0.01℃ 以上） | 計算できない値（1 + αΔT ≤ 0 や無限大）と、図が描けない範囲を防ぐための、このツールの上限。この上限の中では 1 + αΔT ≥ 0.7 になる |

## 材料を足すとき

- 値は、メーカーのカタログ・業界団体・規格・公的機関の資料から取る。資料名・URL・温度範囲を `src` に書く。公式の資料で確かめられない値は載せない
- 足したら README の「計算の定義」の材料の表を直し、規格の照合役のエージェントに出典と突き合わせてもらう

## 更新して公開するとき

- GitHub Pages は main ブランチのルートを公開しています
- 公開しているファイルを変えたら `sw.js` の `VERSION` を上げる。新しいファイルは `ASSETS` に足す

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
python tools/screenshots.py fonts     # docs/screenshots/（fonts は @fontsource の字体を置いたフォルダ）
```

`fonts/` は `npm pack @fontsource/biz-udpgothic @fontsource/ibm-plex-mono` を展開して置く（git には入れない）。
