/* Runs in <head> before first paint: restores the saved theme and flags JS / motion support,
   so the page never flashes the wrong colours or shows content that is about to animate in. */
(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked: fall back to the system theme */ }
  root.classList.add('js');
  if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('motion');
  }
})();
