(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Materials = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const JSSA = { title: 'ステンレス協会「ステンレスの導電率、透磁率、熱膨張率などの物理的性質について」表1', url: 'https://www.jssa.gr.jp/contents/faq-article/q6/', range: '0〜100℃の平均' };
  const MATERIALS = [
    { id: 'sus304', group: 'ステンレス鋼', name: 'SUS304', alpha: 17.3, src: JSSA },
    { id: 'sus316', group: 'ステンレス鋼', name: 'SUS316', alpha: 16.0, src: JSSA },
    { id: 'sus410', group: 'ステンレス鋼', name: 'SUS410', alpha: 9.9, src: JSSA },
    { id: 'sus430', group: 'ステンレス鋼', name: 'SUS430', alpha: 10.4, src: JSSA },
  ];
  return { MATERIALS };
});
