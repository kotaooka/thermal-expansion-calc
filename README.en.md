<div align="center">

<img src="icons/icon-512.png" width="112" alt="">

<h1>Thermal Expansion Calculator (thermal-expansion-calc)</h1>

<p><b>A web tool that gives the size of a part at the temperature you want from its measured length and temperature.</b><br>
The target temperature defaults to 20 °C, so as is it converts a measured value to 20 °C. It also computes the error range from coefficient uncertainty and temperature error, and plots the change over the temperature range you use.</p>

<p>
<a href="https://kotaooka.github.io/thermal-expansion-calc/en/"><b>Open the web app</b></a> ·
<a href="https://kotaooka.github.io/qc-workbench/en/"><b>QC Workbench</b></a> ·
<a href="#features"><b>Features</b></a> ·
<a href="#verification"><b>Verification</b></a> ·
<a href="README.md" lang="ja"><b>日本語</b></a>
</p>

<p>
<a href="https://github.com/kotaooka/thermal-expansion-calc/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/kotaooka/thermal-expansion-calc/test.yml?branch=main&style=flat&label=tests" alt="tests"></a>
<img src="https://img.shields.io/badge/PWA-offline-1d5c96?style=flat" alt="PWA offline">
<a href="LICENSE"><img src="https://img.shields.io/github/license/kotaooka/thermal-expansion-calc?style=flat&color=1d5c96" alt="License"></a>
</p>

<p>
<img src="docs/screenshots/en-main.png" width="800" alt="Screen: a value measured on an A5052 part at 26.5 °C converted to 20 °C, with the chart of dimension change versus temperature">
</p>

</div>

- No installation needed: open it in your browser.
- **Your data and files never leave this device.** All calculations run in your browser.
- The fonts (BIZ UDPGothic, IBM Plex Mono) are loaded from Google Fonts, so opening the page connects to Google's servers.
- Your inputs are saved in this browser and restored the next time you open it.
- Once opened, it **works offline**. You can also add it to your phone or PC as an app.

<p>
<img src="docs/screenshots/en-change.png" width="560" alt="Screen with the target temperature set to 60 °C">
<img src="docs/screenshots/en-mobile.png" width="220" alt="Phone screen (dark)">
</p>

## Features

### Why convert to 20 °C

The standard reference temperature for dimensions is 20 °C (ISO 1, JIS B 0680). Drawing dimensions are sizes at 20 °C, so a value measured on a shop floor without air conditioning, or on a part still warm from machining, cannot be compared with the tolerance as it is. For example, a 150 mm aluminum alloy part measured at 26.5 °C reads about 23 µm longer than at 20 °C.

### Inputs

- Material: pick one from the list to fill in its CTE (34 materials; sources in the table below). You can also type the coefficient directly
- Dimension and temperature: the measured length, the part temperature and the target temperature (default 20 °C; the Set to 20 °C button brings it back)
- Error estimate: coefficient uncertainty (±%) and temperature error (±°C)
- Temperature range of use: the minimum and maximum temperatures (default −20 to 80 °C). The chart axis uses this range too

### Outputs

- The size at the target temperature and the change from the measured length (at 20 °C, these are the size at 20 °C and the correction)
- The sizes at the minimum and maximum temperatures, and the size difference over the range
- Error range: the sum (worst case) and the root sum of squares (RSS) of the error from coefficient uncertainty and the error from temperature error
- Chart of dimension change versus temperature: the change from the measured length, the error band, and lines at the part temperature and the target temperature
- Breakdown: temperature difference, change, size at 20 °C, size at the target temperature, each error, and change per 1 °C
- Notes: the measuring instrument's expansion is not corrected, temperatures far from 20 °C, and how plastic coefficients behave
- Copy results (tab-separated, ready to paste into Excel)

## Calculation definitions

The coefficient of linear thermal expansion α is referenced to the size at 20 °C, and the size at temperature T is L(T) = L₂₀ × (1 + α × (T − 20)) (the same form as equation (3) in Doiron 2006, NIST).

| Calculation | Formula |
|---|---|
| Size at 20 °C | L₂₀ = L ÷ (1 + α × (T₁ − 20)) (L is the measured length, T₁ the part temperature) |
| Size at the minimum Tₗ and maximum Tₕ temperatures | L₂₀ × (1 + α × (T − 20)); size difference over the range = L₂₀ × α × (Tₕ − Tₗ) |
| Size at the target temperature T₂ | L₂ = L₂₀ × (1 + α × (T₂ − 20)); L₂ = L₂₀ when T₂ = 20 °C |
| Change | L₂ − L = L₂₀ × α × (T₂ − T₁); the correction to 20 °C when T₂ = 20 °C |
| Error from coefficient uncertainty | \|change\| × p ÷ 100 (p is ±%) |
| Error from temperature error | L₂₀ × α × t (t is ±°C). The error applies only to the measured part temperature; the target temperature is a value you choose, so it has no error |
| Error range | worst case = sum of the two, RSS = √(sum of the squares of the two) |

### Materials and sources

Values come from manufacturers' catalogs, industry associations and similar sources, and the app shows each value with the temperature range stated in its source.

| Material | CTE (×10⁻⁶/K) | Temperature range | Source |
|---|---|---|---|
| SUS304 / SUS316 / SUS410 / SUS430 | 17.3 / 16.0 / 9.9 / 10.4 | mean over 0 to 100 °C | [Japan Stainless Steel Association](https://www.jssa.gr.jp/contents/faq-article/q6/) Table 1 |
| DC11 (equivalent to SKD11) / DC53, quenched and tempered | 10.6 / 11.5 | 20 to 100 °C | [Daido Steel SD2310](https://www.daido.co.jp/common/pdf/pages/products/tool/sd2310_cold_en.pdf) |
| Gauge blocks: steel / carbide / ceramic | 10.8±0.5 / 5.5±1.0 / 9.3±0.5 | not stated | [Mitutoyo catalog, section E](https://www.mitutoyo.com/webfoo/wp-content/uploads/E_section.pdf) |
| A1100-H18 | 23.6 | 20 °C | [Japan Aluminium Association](https://www.aluminum.or.jp/aluminumtoha/pdf/AboutAluminum.pdf) table of physical properties |
| A5052-H34 | 23.8 | not stated | [Sakai Aluminium](https://www.sakaial.co.jp/products/0004/) property comparison table |
| A6061-T6 | 23.6 | not stated (unit also not stated) | [UACJ](https://uaac.uacj-group.com/product12/) |
| C1100 (tough pitch copper) | 17.7 | 20 to 300 °C | [Aurubis](https://aurubis.com/dam/jcr:46190e64-c82a-4f86-b990-a0870243bbe8/PNA%20211_Cu-ETP_C11000-E.N-%5BRP%5D.pdf) |
| C2600 (brass) | 19.9 | mean over 293 to 573 K | [Mitsubishi Materials](https://www.mitsubishi-copper.com/en/products/materials/brass/) |
| Phosphor bronze CuSn6 (equivalent to C5191) | 18.5 | 20 to 300 °C | [Aurubis](https://www.aurubis.com/dam/jcr:6eaf4a8d-ba49-4d2b-ae4f-72c36374a8fa/PNA%20282_CuSn6_C51900-EN.pdf) |
| Titanium (grade not stated) | 8.4 | not stated | [Daido Steel](https://www.daido.co.jp/en/products/titanium/properties/index.html) |
| Alumina 99 % (Kyocera AO479O) | 7.2 | 40 to 400 °C | [Kyocera](https://global.kyocera.com/prdct/fc/list/tokusei/bouchou/) |
| Fused quartz | 0.55 | 20 to 320 °C | [Momentive Technologies](https://www.momentivetech.com/quartz-properties-2024) |
| POM (Tenac 4010) | 100 | not stated | [Asahi Kasei](https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/10/tenac_pamphlet.pdf) |
| PA66 (Leona 1300S, as molded) | 80 | not stated | [Asahi Kasei](https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/08/LEONA_%E7%89%A9%E6%80%A7%E8%A1%A8.pdf) |
| PC (Iupilon S-3000R, flow direction) | 65 | not stated | [Mitsubishi Engineering-Plastics](https://www.m-ep.co.jp/assets/document/product/pdf/en/emi-shielding1-properties.pdf) |
| PEEK (VICTREX 450G, flow direction) | 45 | below 143 °C | [Victrex](https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g) |
| ABS (Terluran GP-22) | 95 (the datasheet gives 80 to 110; midpoint) | not stated | [INEOS Styrolution](https://eshop.ineos-styrolution.com/Product/Terluran_TERLURAN-GP-22_SKU300600120827.html) |
| PP homopolymer (TotalEnergies 3281, extrusion grade) | 100 | not stated | [TotalEnergies](https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/3281-US.pdf) |
| PMMA (Parapet G) | 60 | not stated | [Kuraray](https://methacrylate.kuraray.com/content/dam/methacrylate/ja/documents/parapet_jp.pdf) property table 1 |
| PA6 (UBE Nylon 1013B) | 80 | not stated | [UBE](https://ube.com/ube/en/assets/images-en/pdf/nylon/1013B.pdf) |
| PBT (Toraycon 1401X06) | 94 | not stated | [Toray](https://www.plastics.toray/ja/technical/toraycon/tec_003.html) table 6 |
| PPS (Torelina A900, flow direction) | 46 (transverse 49) | −40 to 90 °C | [Toray](https://www.plastics.toray/ja/technical/torelina/tec_015.html) Table 6.2 |
| PA66-GF30 (Ultramid A3EG6), flow / transverse | 28 / 88 | 23 to 55 °C | [BASF](https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6) |
| PBT-GF30 (Duranex 3300), flow / transverse | 20 / 110 | 23 to 55 °C | [Daicel](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001ePikgYAC) table 1-1 (manufacturer in-house method) |
| PPS-GF40 (Durafide 1140A6), flow / transverse | 10 / 50 | 23 to 55 °C | [Daicel](https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eMMK9YAO) table 1-1 (manufacturer in-house method) |

For A6061-T6 we could not find a manufacturer's document that states both the unit and the temperature range. The UACJ value is read as ×10⁻⁶/°C. It agrees with a copy of a Kaiser Aluminum datasheet (23.6 ×10⁻⁶/K over 20 to 100 °C), but the Kaiser original has not been checked.

Carbon steel (S45C, SS400), gray cast iron, A2017, A7075, ADC12, C3604, Invar, granite, HDPE and PTFE are not in the list because their values could not be confirmed in official sources. Enter the value from your material's datasheet as a custom value.

## Notes on use

- **Only the expansion of the part is corrected.** The measuring instrument (caliper, micrometer, gauge block, CMM scale) expands too. If the instrument and the part are at the same temperature and expand similarly (such as a steel part measured with a steel micrometer), this correction overcorrects
- The coefficient is treated as constant with temperature. Source values are means over a temperature range, so at temperatures far from 20 °C (beyond about ±50 °C), check that the source's temperature range matches
- The part temperature is assumed to be uniform. If the part has temperature differences inside it, such as right after machining or handling, wait until its temperature settles before measuring
- Plastic coefficients vary widely with the grade, fillers and molding direction (flow versus transverse). Dimension change from water absorption is not included
- The error range is a rough estimate from only two sources: coefficient uncertainty and temperature error. It does not include the error of the measuring instrument itself, or the coverage factor and degrees of freedom of the GUM
- Use "." as the decimal point. Commas (such as 150,012) are rejected to avoid misreading
- The listed values are typical values. The same material can differ by manufacturer, heat treatment and temper

## Verification

`node tests/test.js` checks the following (174 tests pass).

- **Comparison with an independent implementation**: a separate implementation of the formulas with Python's `decimal` (50 digits) (`tests/make_expected.py`) is compared with every value of 30 cases (conversion to the target temperature, conversion to 20 °C with the target temperature set to 20 °C, and the sizes at the minimum and maximum temperatures and their difference), varying the coefficient, dimension, temperature and error conditions. The largest relative difference is 9.4×10⁻¹⁵
- **Published example**: Example 1 of T. Doiron, "Uncertainties Related to Thermal Expansion in Dimensional Metrology" (NCSLI 2006, NIST) (a 100 mm steel ring gauge, α = 12×10⁻⁶/°C, a ±1 °C rectangular temperature distribution, a mean offset of 0.5 °C from 20 °C) matches the standard uncertainty from the test gauge temperature, 0.69 µm, and from the coefficient, 0.035 µm (entering a coefficient uncertainty of 0.7/12 = 5.83 % and a temperature error of 1/√3 °C in this tool). This checks the sensitivity to temperature and coefficient; this tool's "worst case" and "RSS" are different from the paper's combined standard uncertainty (1.10 µm)
- **Properties**: the change is 0 when the part temperature and the target temperature are equal, converting and converting back returns the original value, the error from temperature error does not depend on the target temperature, and the chart line and band match the computed change and error range
- **Invalid input**: empty, text, commas, dimensions and coefficients of 0 or less, dimensions of 1,000,000 mm or more, coefficients of 1000×10⁻⁶/K or more, temperatures of −273.15 °C or less or 10,000 °C or more, numbers too large, and negative uncertainty show the reason at the field and do not calculate. An invalid minimum or maximum temperature (the minimum not below the maximum, and so on) shows the reason at those fields and leaves out only the sizes at those temperatures and the chart
- **Material list**: every material has a coefficient, source title, URL and temperature range, and ids do not repeat. The coefficients were checked one by one against the sources, copied into the tests, and compared with the list
- **English version**: every Japanese string on the page and in the scripts has a translation, the generated English page is in sync with the Japanese page, no Japanese is left in the English page, and the placeholders match

No published example gives the converted size at 20 °C itself, so the converted values are checked against the independent implementation. To check by hand: an A5052 part (α = 23.8×10⁻⁶/K) measured at 150.012 mm at 26.5 °C gives 150.012 ÷ (1 + 23.8×10⁻⁶ × 6.5) = 149.98880 mm.

## For developers

File structure, tests and publishing steps are in [docs/development.md](docs/development.md) (in Japanese).

## License

[MIT License](LICENSE)
