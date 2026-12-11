# Claude 向けの作業規則

測定値の 20℃ 換算と、温度による寸法変化を計算する Web ツール。仕様は SPEC.md、利用者向けの説明は README.md、開発の手順は docs/development.md。

## 作業の規則
- 作業の進め方・確かめ方・Issue・コミットの規則は app-dev-workflow スキルに従う。ここにはこのリポジトリ固有のことだけを書く。
- コミットの作者・コミッタは `kotaooka <115392256+kotaooka@users.noreply.github.com>`。コミット前にこのリポジトリで次を実行する。
  ```
  git config user.name "kotaooka"
  git config user.email "115392256+kotaooka@users.noreply.github.com"
  ```

## 作業の前に
- `docs/development.md` を読む（ファイル構成・単位・実装のメモ・公開の手順がある）。
- 画面・README の色・字体・文言・配置は kotaooka/qc-workbench の `DESIGN.md` に従う。

## push する前に（CI と同じ確認。すべて通るまで push しない）
```
node tools/make-en.js
node tests/test.js
python scripts/check-leaks.py .
```
- push の前に、qc-workbench-new-tool スキルの「push の前の確認」（`references/verify.md`）を行う。

## 検算の原則
- 期待値は出典の資料の値・公表された例題・独立した実装（`tests/make_expected.py`：Python の `decimal` で式を別に書いたもの）の値にする。Claude 自身が計算した値を期待値にしない。
- 材料の係数は `js/materials.js` に出典（資料名・URL・温度範囲）と一緒に持つ。公式の資料で確かめられない値は載せない。
- 計算や材料の値を変えたら、README の「計算の検証」（出典・照合件数・最大の差）を実際の結果に合わせて直す。

## 公開ファイルを更新したとき
- 公開しているファイル（ページ・JS・アイコン・文言）を変えたら `sw.js` の `VERSION` を上げる。新しいファイルは `ASSETS` にも足す。
- 画面の文を変えたら `i18n/en.json` に訳を足し、`node tools/make-en.js` で英語版を作り直す（`en/index.html`・`en/manifest.webmanifest`・`js/i18n-en.js` は手で直さない）。手順は docs/development.md の「英語版」。
- 見た目を変えたら `docs/screenshots/` を `tools/screenshots.py` で、ツール名・説明・札を変えたら og 画像を `tools/make_og.py`（英語は `--en`）で作り直す。
