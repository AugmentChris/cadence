// Loaded as a classic (render-blocking) script in <head> so an explicit
// light/dark choice is on <html> before first paint — no flash of the wrong
// theme. Must stay tiny and dependency-free; theme.js owns everything else.
(function () {
  try {
    var t = localStorage.getItem('cft:theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
