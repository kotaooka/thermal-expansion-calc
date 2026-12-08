(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Materials = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const MATERIALS = [];
  return { MATERIALS };
});
