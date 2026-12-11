/* ==========================================================================
   Lalaangan — fade boxes out as they scroll up under the header
   Used by Collection and Quests (Home has its own version in js/home.js).

   Add it after the page's own script and say which boxes should fade:
     <script src="js/fade-scroll.js" data-targets="#grid .card"></script>
   data-targets is a CSS selector (a comma list works). Boxes drawn later
   (filters, tabs) are picked up automatically.

   A box is cut off cleanly at the bottom of the header and fades as more of it
   passes that line, so it never overlaps the title, count, chips or tabs.
   ========================================================================== */
(function () {
  var script = document.currentScript;
  var selector = script && script.dataset.targets;
  var scroller = document.querySelector('.screen');
  var header = scroller && scroller.querySelector('.hd');
  if (!selector || !scroller || !header) return;

  var GAP = 4;   // px of breathing room under the header
  var ticking = false;

  function fade() {
    ticking = false;
    var line = header.getBoundingClientRect().bottom + GAP;
    scroller.querySelectorAll(selector).forEach(function (box) {
      var r = box.getBoundingClientRect();
      var cut = Math.min(r.height, Math.max(0, line - r.top));   // part already above the line
      var visible = r.height ? 1 - cut / r.height : 1;
      box.style.clipPath = cut ? 'inset(' + cut.toFixed(1) + 'px 0 0 0)' : '';
      box.style.opacity = visible >= 1 ? '' : Math.max(0, visible).toFixed(2);
      box.style.pointerEvents = visible < 0.15 ? 'none' : '';
    });
  }
  function queue() {
    if (!ticking) { ticking = true; requestAnimationFrame(fade); }
  }

  scroller.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  new MutationObserver(queue).observe(scroller, { childList: true, subtree: true });
  fade();
})();
