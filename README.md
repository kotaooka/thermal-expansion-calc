<div align="center">

<img src="icons/icon-512.png" width="112" alt="">

<h1>熱膨張計算機（thermal-expansion-calc）</h1>

<p><b>測った寸法と部品の温度から、求めたい温度のときの寸法を出す Web ツールです。</b><br>
求めたい温度は既定で20℃なので、そのまま使うと測定値を20℃に換算できます。係数のばらつき・温度の誤差によるずれの幅も求め、使う温度範囲での寸法の変化を図にします。</p>

<p>
<a href="https://kotaooka.github.io/thermal-expansion-calc/"><b>Web 版を開く</b></a> ·
<a href="https://kotaooka.github.io/qc-workbench/"><b>QC Workbench</b></a> ·
<a href="#できること"><b>できること</b></a> ·
<a href="#計算の検証"><b>計算の検証</b></a> ·
<a href="README.en.md" lang="en"><b>English</b></a>
</p>

<p>
<a href="https://github.com/kotaooka/thermal-expansion-calc/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/kotaooka/thermal-expansion-calc/test.yml?branch=main&style=flat&label=tests" alt="tests"></a>
<img src="https://img.shields.io/badge/PWA-offline-1d5c96?style=flat" alt="PWA offline">
<a href="LICENSE"><img src="https://img.shields.io/github/license/kotaooka/thermal-expansion-calc?style=flat&color=1d5c96" alt="License"></a>
</p>

<p>
<img src="docs/screenshots/main.png" width="800" alt="画面：A5052の部品を26.5℃で測った値を20℃に換算した結果と、温度と寸法の変化の図">
</p>

</div>

- インストールは不要で、ブラウザで開くだけで使えます
- **入力したデータやファイルは、この端末の外に送りません**。計算はすべてブラウザの中で行います
- 画面の字体（BIZ UDPゴシック・IBM Plex Mono）は Google Fonts から読み込むため、開いたときに Google のサーバーへ接続します
- 入力した値はこの端末のブラウザに自動で保存し、次に開いたときに続きから使えます
- 一度開けば**オフラインでも動きます**。スマートフォンやPCにアプリとして追加することもできます
- 英語版（[English](https://kotaooka.github.io/thermal-expansion-calc/en/)）もあります。画面の右上のリンクで切り替えます

<p>
<img src="docs/screenshots/change.png" width="560" alt="求めたい温度を60℃にした画面">
<img src="docs/screenshots/mobile.png" width="220" alt="スマートフォンの画面（ダーク）">
</p>

## できること

### なぜ20℃に換算するのか

寸法の基準の温度は20℃です（JIS B 0680 / ISO 1）。図面の寸法は「20℃のときの寸法」なので、空調の効いていない現場や、加工の直後で温まった部品を測った値は、そのままでは公差と比べられません。たとえばアルミニウム合金の150 mmの部品は、26.5℃で測ると20℃より約23 µm長く出ます。

### 入れるもの

- 材料：一覧から選ぶと線膨張係数が入ります（34種類。出典は下の表）。係数は直接書き換えることもできます
- 寸法と温度：測った寸法、部品の温度、求めたい温度（既定は20℃。20℃以外にしたときは「20℃にする」で戻せます）
- ずれの見積もり：係数のばらつき（±%）と温度の誤差（±℃）
- 使う温度の範囲：最小温度と最大温度（既定は−20〜80℃）。図の横軸もこの範囲になります

### 出すもの

- 求めたい温度のときの寸法と、測った寸法からの変化量（求めたい温度が20℃なら、20℃に換算した寸法と補正量）
- 最小温度・最大温度のときの寸法と、範囲での寸法の差
- ずれの幅：係数のばらつきによるずれと温度の誤差によるずれの、和（最大）と二乗和の平方根
- 温度と寸法の変化の図：測った寸法からの変化の線、ずれの幅の帯、部品の温度と求めたい温度の線
- 計算の内訳：温度差、変化量、20℃のときの寸法、求めたい温度のときの寸法、各ずれ、1℃あたりの変化
- 注意：測定器の膨張を補正していないこと、20℃から大きく離れた温度、樹脂の係数の扱い
- 結果をコピー（Excelに貼り付けられるタブ区切り）

## 計算の定義

線膨張係数 α は20℃の寸法を基準にした値とし、温度 T での寸法を L(T) = L₂₀ × (1 + α × (T − 20)) とします（NIST の Doiron 2006 の式 (3) と同じ形）。

| 計算 | 式 |
|---|---|
| 20℃のときの寸法 | L₂₀ = L ÷ (1 + α × (T₁ − 20))（L は測った寸法、T₁ は部品の温度） |
| 最小温度 Tₗ・最大温度 Tₕ のときの寸法 | L₂₀ × (1 + α × (T − 20))。範囲での寸法の差 = L₂₀ × α × (Tₕ − Tₗ) |
| 求めたい温度 T₂ のときの寸法 | L₂ = L₂₀ × (1 + α × (T₂ − 20))。T₂ = 20℃ なら L₂ = L₂₀ |
| 変化量 | L₂ − L = L₂₀ × α × (T₂ − T₁)。T₂ = 20℃ なら20℃への補正量 |
| 係数のばらつきによるずれ | \|変化量\| × p ÷ 100（p は ±%） |
| 温度の誤差によるずれ | L₂₀ × α × t（t は ±℃）。誤差は測った部品の温度にだけかけ、求めたい温度は自分で決める値なので誤差なしとします |
| ずれの幅 | 最大 = 2つの和、二乗和 = √（2つの二乗の和） |

### 材料の一覧と出典

値はメーカーのカタログ・業界団体などの資料から取り、資料に書かれた温度範囲と一緒に画面に出します。

| 材料 | 係数（×10⁻⁶/K） | 温度範囲 | 出典 |
|---|---|---|---|
| SUS304 / SUS316 / SUS410 / SUS430 | 17.3 / 16.0 / 9.9 / 10.4 | 0〜100℃の平均 | [ステンレス協会](https://www.jssa.gr.jp/contents/faq-article/q6/) 表1 |
| DC11（SKD11相当）/ DC53、焼入れ焼戻し | 10.6 / 11.5 | 20〜100℃ | [大同特殊鋼 SD2310](https://www.daido.co.jp/common/pdf/pages/products/tool/sd2310_cold_en.pdf) |
| ゲージブロック 鋼 / 超硬 / セラミック | 10.8±0.5 / 5.5±1.0 / 9.3±0.5 | 記載なし | [Mitutoyo カタログ E章](https://www.mitutoyo.com/webfoo/wp-content/uploads/E_section.pdf) |
| A1100-H18 | 23.6 | 20℃ | [日本アルミニウム協会](https://www.aluminum.or.jp/aluminumtoha/pdf/AboutAluminum.pdf) 物理的性質の表 |
| A5052-H34 | 23.8 | 記載なし | [堺アルミ](https://www.sakaial.co.jp/products/0004/) 特性比較の表 |
| A6061-T6 | 23.6 | 記載なし（単位も記載なし） | [UACJ](https://uaac.uacj-group.com/product12/) |
| C1100（タフピッチ銅） | 17.7 | 20〜300℃ | [Aurubis](https://aurubis.com/dam/jcr:46190e64-c82a-4f86-b990-a0870243bbe8/PNA%20211_Cu-ETP_C11000-E.N-%5BRP%5D.pdf) |
| C2600（黄銅） | 19.9 | 293〜573 Kの平均 | [三菱マテリアル](https://www.mitsubishi-copper.com/en/products/materials/brass/) |
| りん青銅 CuSn6（C5191相当） | 18.5 | 20〜300℃ | [Aurubis](https://www.aurubis.com/dam/jcr:6eaf4a8d-ba49-4d2b-ae4f-72c36374a8fa/PNA%20282_CuSn6_C51900-EN.pdf) |
| チタン（グレードの記載なし） | 8.4 | 記載なし | [大同特殊鋼](https://www.daido.co.jp/en/products/titanium/properties/index.html) |
| アルミナ 99%（京セラ AO479O） | 7.2 | 40〜400℃ | [京セラ](https://global.kyocera.com/prdct/fc/list/tokusei/bouchou/) |
| 石英ガラス | 0.55 | 20〜320℃ | [Momentive Technologies](https://www.momentivetech.com/quartz-properties-2024) |
| POM（テナック 4010） | 100 | 記載なし | [旭化成](https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/10/tenac_pamphlet.pdf) |
| PA66（レオナ 1300S 成形直後） | 80 | 記載なし | [旭化成](https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/08/LEONA_%E7%89%A9%E6%80%A7%E8%A1%A8.pdf) |
| PC（ユーピロン S-3000R 流れ方向） | 65 | 記載なし | [三菱エンジニアリングプラスチックス](https://www.m-ep.co.jp/assets/document/product/pdf/en/emi-shielding1-properties.pdf) |
| PEEK（VICTREX 450G 流れ方向） | 45 | 143℃より低い温度 | [Victrex](https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g) |
| ABS（Terluran GP-22） | 95（資料は80〜110の幅。その中央） | 記載なし | [INEOS Styrolution](https://eshop.ineos-styrolution.com/Product/Terluran_TERLURAN-GP-22_SKU300600120827.html) |
| PP ホモポリマー（TotalEnergies 3281 押出用） | 100 | 記載なし | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/3281-US.pdf) |
| PMMA（パラペット G） | 60 | 記載なし | [クラレ](https://methacrylate.kuraray.com/content/dam/methacrylate/ja/documents/parapet_jp.pdf) 物性表1 |
| PA6（UBE ナイロン 1013B） | 80 | 記載なし | [UBE](https://ube.com/ube/en/assets/images-en/pdf/nylon/1013B.pdf) |
| PBT（トレコン 1401X06） | 94 | 記載なし | [東レ](https://www.plastics.toray/ja/technical/toraycon/tec_003.html) 表6 |
| PPS（トレリナ A900 流れ方向） | 46（直角方向は49） | −40〜90℃ | [東レ](https://www.plastics.toray/ja/technical/torelina/tec_015.html) Table.6.2 |
| PA66-GF30（Ultramid A3EG6）流れ方向 / 直角方向 | 28 / 88 | 23〜55℃ | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6) |
| PBT-GF30（ジュラネックス 3300）流れ方向 / 直角方向 | 20 / 110 | 23〜55℃ | [ダイセル](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001ePikgYAC) 表1-1（メーカーの社内の方法） |
| PPS-GF40（ジュラファイド 1140A6）流れ方向 / 直角方向 | 10 / 50 | 23〜55℃ | [ダイセル](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eMMK9YAO) 表1-1（メーカーの社内の方法） |

A6061-T6 は、単位と温度範囲まで書かれたメーカーの資料を見つけられませんでした。UACJ の値を ×10⁻⁶/℃ として読んでいます。Kaiser Aluminum のデータシートの写し（20〜100℃で 23.6 ×10⁻⁶/K）とは合いますが、Kaiser の原本は確かめていません。

炭素鋼（S45C・SS400）、ねずみ鋳鉄、A2017・A7075・ADC12、C3604、インバー、花こう岩、HDPE、PTFEは、公式の資料で値を確かめられなかったので一覧に入れていません。使う材料の資料の値を「任意の値」として入れてください。

## 使うときの注意

- **部品の膨張だけを補正します**。測定器（ノギス・マイクロメータ・ゲージブロック・三次元測定機のスケール）も伸びています。測定器と部品が同じ温度で、材料の膨張が近いとき（鋼の部品を鋼のマイクロメータで測るなど）は、補正しすぎになります
- 係数は温度によらず一定として計算します。資料の値は温度範囲ごとの平均なので、20℃から大きく離れた温度（目安として±50℃を超える）では、資料の温度範囲と合っているかを確かめてください
- 部品の温度は一様とします。加工の直後や手で持った直後など、部品の中に温度の差があるときは、温度がなじむまで待ってから測ってください
- 樹脂の係数は、グレード・充填材・成形の向き（流れ方向と直角方向）で大きく変わります。吸水による寸法変化はこの計算に入りません
- ずれの幅は、係数のばらつきと温度の誤差の2つだけから出す目安です。測定器そのものの誤差や、GUMに沿った包含係数・自由度は含みません
- 小数点は「.」で入れてください。コンマ（150,012 など）は読み違いを防ぐため受け付けません
- 一覧の値は代表値です。同じ材料でも、メーカー・熱処理・調質で値が変わります

## 計算の検証

`node tests/test.js` で次を確かめています（174件合格）。

- **独立した実装との照合**：Python の `decimal`（50桁）で式を別に書いた実装（`tests/make_expected.py`）と、係数・寸法・温度・ずれの条件を変えた30組の全部の値（求めたい温度への換算、求めたい温度を20℃にしたときの20℃換算、最小温度・最大温度のときの寸法と差）を照合。最大の相対差は 9.4×10⁻¹⁵ です
- **公表された例題**：NIST の T. Doiron「Uncertainties Related to Thermal Expansion in Dimensional Metrology」（NCSLI 2006）の例題1（100 mm の鋼のリングゲージ、α = 12×10⁻⁶/℃、温度の幅 ±1℃ の矩形分布、20℃との差の平均 0.5℃）で、試験ゲージの温度による標準不確かさ 0.69 µm、係数による標準不確かさ 0.035 µm と一致（このツールでは、係数のばらつきを 0.7/12 = 5.83%、温度の誤差を 1/√3 ℃ として入れたとき）。これは温度と係数に対する感度の照合で、このツールの「最大」「二乗和」は論文の合成標準不確かさ（1.10 µm）とは別のものです
- **性質**：部品の温度と求めたい温度が同じなら変化量が0、換算して戻すと元の値に戻る、温度の誤差によるずれは求めたい温度によらない、図の線と帯が結果の変化量・ずれの幅と一致する
- **不正な入力**：空・文字・コンマ・0以下の寸法と係数・1000000 mm以上の寸法・1000×10⁻⁶/K以上の係数・−273.15℃以下や10000℃以上の温度・大きすぎる数値・負のばらつきで、その欄に理由を出して計算しない。最小温度・最大温度の誤り（最小温度 ≥ 最大温度など）は、その欄に理由を出し、最小・最大温度のときの寸法と図だけを出さない
- **材料の一覧**：全部の材料に係数・出典の資料名・URL・温度範囲があり、id が重ならない。係数は出典の資料と1件ずつ突き合わせた値をテストに写し、一覧の値と照合しています
- **英語版**：画面とスクリプトの日本語の文すべてに訳があり、作った英語版のページが日本語版と食い違わず、英語版に日本語が残らず、差し込む値の印（{0} など）が訳と一致する

公表された例題で20℃に換算した寸法そのものを示したものは見つからなかったので、換算の値は独立した実装との照合で確かめています。手で確かめるときは、たとえば A5052（α = 23.8×10⁻⁶/K）の150.012 mmを26.5℃で測った場合、150.012 ÷ (1 + 23.8×10⁻⁶ × 6.5) = 149.98880 mm です。

## 開発者向け

ファイル構成・テスト・公開の手順は [docs/development.md](docs/development.md) にあります。

## ライセンス

[MIT License](LICENSE)
