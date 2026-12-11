/* ==========================================================================
   Lalaangan — keep the background the same as Home (Collection, Quests, Profile)
   Home lines the land up with the creature's feet (js/home.js) and saves where the
   sky picture sits. This puts the picture in the same place on the other screens.
   Needs the scene markup from css/scene.css.
   ========================================================================== */
(function () {
  var scene = document.querySelector('.scene');
  var bg = scene && scene.querySelector('.scene__bg');
  if (!scene || !bg) return;

  function apply() {
    var saved;
    try { saved = JSON.parse(localStorage.getItem('lalaangan_scene')); } catch (e) {}
    if (!saved || !saved.h || !scene.offsetHeight) return;   // Home not opened yet: keep the default

    var W = scene.offsetWidth, H = scene.offsetHeight;
    var ratio = (bg.naturalWidth && bg.naturalHeight) ? bg.naturalWidth / bg.naturalHeight : 1628 / 2894;
    var h = Math.max(saved.h * H, W / ratio);   // never narrower than the screen
    var w = h * ratio;

    bg.style.inset = 'auto';
    bg.style.objectFit = 'fill';
    bg.style.width = w + 'px';
    bg.style.height = h + 'px';
    bg.style.left = (W - w) / 2 + 'px';
    bg.style.top = Math.min(0, saved.top * H) + 'px';
  }

  bg.addEventListener('load', apply);
  window.addEventListener('resize', apply);
  window.addEventListener('load', apply);
  apply();
})();
