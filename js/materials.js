(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Materials = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const JSSA = { title: 'ステンレス協会「ステンレスの導電率、透磁率、熱膨張率などの物理的性質について」表1', url: 'https://www.jssa.gr.jp/contents/faq-article/q6/', range: '0〜100℃の平均' };
  const DAIDO_TOOL = { title: '大同特殊鋼「Cold Work Tool Steel Physical Properties」No. SD2310（2023.06）', url: 'https://www.daido.co.jp/common/pdf/pages/products/tool/sd2310_cold_en.pdf', range: '20〜100℃', note: '焼入れ1030℃・焼戻し180℃×2回の値' };
  const MITUTOYO = { title: 'Mitutoyo カタログ E章 Gage Blocks「Material of CERA block」の表', url: 'https://www.mitutoyo.com/webfoo/wp-content/uploads/E_section.pdf', range: '温度範囲の記載なし' };
  const UACJ = { title: 'UACJ「高導電性合金板（ALmitas+ EC2）」機械的特性の表', url: 'https://uaac.uacj-group.com/product12/', range: '温度範囲・単位の記載なし', note: '×10⁻⁶/℃として読んだ値' };
  const MATERIALS = [
    { id: 'sus304', group: 'ステンレス鋼', name: 'SUS304', alpha: 17.3, src: JSSA },
    { id: 'sus316', group: 'ステンレス鋼', name: 'SUS316', alpha: 16.0, src: JSSA },
    { id: 'sus410', group: 'ステンレス鋼', name: 'SUS410', alpha: 9.9, src: JSSA },
    { id: 'sus430', group: 'ステンレス鋼', name: 'SUS430', alpha: 10.4, src: JSSA },
    { id: 'dc11', group: '工具鋼', name: 'DC11（SKD11相当）焼入れ焼戻し', alpha: 10.6, src: DAIDO_TOOL },
    { id: 'dc53', group: '工具鋼', name: 'DC53 焼入れ焼戻し', alpha: 11.5, src: DAIDO_TOOL },
    { id: 'gb-steel', group: 'ゲージブロック', name: '鋼製ゲージブロック', alpha: 10.8, src: Object.assign({ note: '±0.5' }, MITUTOYO) },
    { id: 'gb-carbide', group: 'ゲージブロック', name: '超硬（WC-Co）ゲージブロック', alpha: 5.5, src: Object.assign({ note: '±1.0' }, MITUTOYO) },
    { id: 'gb-cera', group: 'ゲージブロック', name: 'セラミック（ジルコニア）ゲージブロック', alpha: 9.3, src: Object.assign({ note: '±0.5' }, MITUTOYO) },
    { id: 'a1100', group: 'アルミニウム', name: 'A1100-H18', alpha: 23.6, src: { title: '日本アルミニウム協会「アルミニウムとは」物理的性質の表', url: 'https://www.aluminum.or.jp/aluminumtoha/pdf/AboutAluminum.pdf', range: '20℃' } },
    { id: 'a5052', group: 'アルミニウム', name: 'A5052-H34', alpha: 23.8, src: { title: '堺アルミ「低熱膨張アルミニウム合金板」特性比較の表', url: 'https://www.sakaial.co.jp/products/0004/', range: '温度範囲の記載なし', note: '資料の注記ではアルミニウムハンドブックまたは軽金属学会資料からの引用' } },
    { id: 'a6061', group: 'アルミニウム', name: 'A6061-T6', alpha: 23.6, src: UACJ },
    { id: 'c1100', group: '銅・銅合金', name: 'C1100（タフピッチ銅）', alpha: 17.7, src: { title: 'Aurubis Material Datasheet Cu-ETP（PNA 211）', url: 'https://aurubis.com/dam/jcr:46190e64-c82a-4f86-b990-a0870243bbe8/PNA%20211_Cu-ETP_C11000-E.N-%5BRP%5D.pdf', range: '20〜300℃', note: 'JIS C1100は資料の「相当する規格」の欄（JIS C110）による' } },
    { id: 'c2600', group: '銅・銅合金', name: 'C2600（黄銅）', alpha: 19.9, src: { title: '三菱マテリアル 銅加工事業「Brass」Physical properties の表', url: 'https://www.mitsubishi-copper.com/en/products/materials/brass/', range: '293〜573 Kの平均' } },
    { id: 'cusn6', group: '銅・銅合金', name: 'りん青銅 CuSn6（C5191相当）', alpha: 18.5, src: { title: 'Aurubis Material Datasheet CuSn6（PNA 282）', url: 'https://www.aurubis.com/dam/jcr:6eaf4a8d-ba49-4d2b-ae4f-72c36374a8fa/PNA%20282_CuSn6_C51900-EN.pdf', range: '20〜300℃', note: 'JIS C5191は資料の「相当する規格」の欄による' } },
    { id: 'ti', group: 'チタン', name: 'チタン（グレードの記載なし）', alpha: 8.4, src: { title: '大同特殊鋼「Basic physical properties of Titanium Alloys」の「Titanium」の行', url: 'https://www.daido.co.jp/en/products/titanium/properties/index.html', range: '温度範囲の記載なし' } },
    { id: 'alumina', group: 'セラミック・ガラス', name: 'アルミナ 99%（京セラ AO479O）', alpha: 7.2, src: { title: '京セラ ファインセラミックス「Coefficient of Thermal Expansion」', url: 'https://global.kyocera.com/prdct/fc/list/tokusei/bouchou/', range: '40〜400℃' } },
    { id: 'quartz', group: 'セラミック・ガラス', name: '石英ガラス（Momentive）', alpha: 0.55, src: { title: 'Momentive Technologies「Quartz Properties」Typical Physical Properties of Fused Quartz', url: 'https://www.momentivetech.com/quartz-properties-2024', range: '20〜320℃' } },
    { id: 'pom', group: '樹脂', name: 'POM（テナック 4010）', alpha: 100, src: { title: '旭化成「テナック（ホモポリマー）物性表-1」', url: 'https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/10/tenac_pamphlet.pdf', range: '温度範囲の記載なし', note: 'ISO 11359。10×10⁻⁵/Kを換算' } },
    { id: 'pa66', group: '樹脂', name: 'PA66（レオナ 1300S 成形直後）', alpha: 80, src: { title: '旭化成 Leona Series Data Sheet', url: 'https://www.asahi-kasei-plastics.com/wp-content/uploads/2021/08/LEONA_%E7%89%A9%E6%80%A7%E8%A1%A8.pdf', range: '温度範囲の記載なし', note: 'ASTM D696。DRY（成形直後）の値。8×10⁻⁵/Kを換算' } },
    { id: 'pc', group: '樹脂', name: 'PC（ユーピロン S-3000R 流れ方向）', alpha: 65, src: { title: '三菱エンジニアリングプラスチックス「Iupilon EMI shielding grade – Properties」', url: 'https://www.m-ep.co.jp/assets/document/product/pdf/en/emi-shielding1-properties.pdf', range: '温度範囲の記載なし', note: 'ISO 11359-2。参考のS-3000Rの列。直角方向は66' } },
    { id: 'peek', group: '樹脂', name: 'PEEK（VICTREX 450G 流れ方向）', alpha: 45, src: { title: 'VICTREX 450G™ Polymer - Datasheet', url: 'https://www.victrex.com/en/downloads/datasheets/victrex-peek-450g', range: '143℃より低い温度', note: 'ISO 11359-2。平均は55' } },
    { id: 'abs', group: '樹脂', name: 'ABS（Terluran GP-22）', alpha: 95, src: { title: 'INEOS Styrolution「TERLURAN GP-22 Technical Datasheet」', url: 'https://eshop.ineos-styrolution.com/Product/Terluran_TERLURAN-GP-22_SKU300600120827.html', range: '温度範囲の記載なし', note: 'ISO 11359。資料は80〜110の幅で、その中央の値' } },
    { id: 'pp', group: '樹脂', name: 'PP ホモポリマー（TotalEnergies 3281 押出用）', alpha: 100, src: { title: 'TotalEnergies「Polypropylene 3281 Technical Data Sheet」', url: 'https://polymers.totalenergies.com/sites/g/files/wompnd5016/files/site_collection_documents/Technical%20Datasheets/3281-US.pdf', range: '温度範囲の記載なし', note: 'ASTM D696。10×10⁻⁵ cm/cm/℃を換算' } },
    { id: 'pmma', group: '樹脂', name: 'PMMA（パラペット G）', alpha: 60, src: { title: 'クラレ「パラペット 総合カタログ」物性表1', url: 'https://methacrylate.kuraray.com/content/dam/methacrylate/ja/documents/parapet_jp.pdf', range: '温度範囲の記載なし', note: 'JIS K7197。6×10⁻⁵/℃を換算' } },
    { id: 'pa6', group: '樹脂', name: 'PA6（UBE ナイロン 1013B）', alpha: 80, src: { title: 'UBE「UBE Nylon 1013B Polyamide 6」物性表', url: 'https://ube.com/ube/en/assets/images-en/pdf/nylon/1013B.pdf', range: '温度範囲の記載なし', note: 'ISO 11359-2。8.0×10⁻⁵/Kを換算' } },
    { id: 'pbt', group: '樹脂', name: 'PBT（トレコン 1401X06）', alpha: 94, src: { title: '東レ「PBT樹脂 トレコン 熱的性質」表6', url: 'https://www.plastics.toray/ja/technical/toraycon/tec_003.html', range: '温度範囲の記載なし', note: '9.4×10⁻⁵/℃を換算' } },
    { id: 'pps', group: '樹脂', name: 'PPS（トレリナ A900 流れ方向）', alpha: 46, src: { title: '東レ「PPS樹脂 トレリナ 線膨張係数」Table.6.2', url: 'https://www.plastics.toray/ja/technical/torelina/tec_015.html', range: '−40〜90℃', note: 'TMA。直角方向は49。90〜200℃では109（直角方向111）' } },
    { id: 'pa66-gf30-md', group: '樹脂', name: 'PA66-GF30 流れ方向（Ultramid A3EG6）', alpha: 28, src: { title: 'BASF「Product Information Ultramid® A3EG6」', url: 'https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6', range: '23〜55℃', note: 'ISO 11359-1/-2' } },
    { id: 'pa66-gf30-td', group: '樹脂', name: 'PA66-GF30 直角方向（Ultramid A3EG6）', alpha: 88, src: { title: 'BASF「Product Information Ultramid® A3EG6」', url: 'https://download.basf.com/p1/8a8082587fd4b608017fd6587a9757d9/en/ULTRAMID%253Csup%253E%25C2%25AE%253Csup%253E_A3EG6', range: '23〜55℃', note: 'ISO 11359-1/-2' } },
    { id: 'pbt-gf30-md', group: '樹脂', name: 'PBT-GF30 流れ方向（ジュラネックス 3300）', alpha: 20, src: { title: 'ダイセル「ジュラネックス 3300 グレードシリーズ」表1-1', url: 'https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001ePikgYAC', range: '23〜55℃', note: '弊社法（メーカーの社内の方法）。2×10⁻⁵/℃を換算' } },
    { id: 'pbt-gf30-td', group: '樹脂', name: 'PBT-GF30 直角方向（ジュラネックス 3300）', alpha: 110, src: { title: 'ダイセル「ジュラネックス 3300 グレードシリーズ」表1-1', url: 'https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001ePikgYAC', range: '23〜55℃', note: '弊社法（メーカーの社内の方法）。11×10⁻⁵/℃を換算' } },
    { id: 'pps-gf40-md', group: '樹脂', name: 'PPS-GF40 流れ方向（ジュラファイド 1140A6）', alpha: 10, src: { title: 'ダイセル「ジュラファイド 1140A6 グレードシリーズ」表1-1', url: 'https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eMMK9YAO', range: '23〜55℃', note: '弊社法（メーカーの社内の方法）。1×10⁻⁵/℃を換算' } },
    { id: 'pps-gf40-td', group: '樹脂', name: 'PPS-GF40 直角方向（ジュラファイド 1140A6）', alpha: 50, src: { title: 'ダイセル「ジュラファイド 1140A6 グレードシリーズ」表1-1', url: 'https://hpps.daicel.com/global/sfc/servlet.shepherd/document/download/069RB00001eMMK9YAO', range: '23〜55℃', note: '弊社法（メーカーの社内の方法）。5×10⁻⁵/℃を換算' } },
  ];
  return { MATERIALS };
});
