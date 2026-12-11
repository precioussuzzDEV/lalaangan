/* ==========================================================================
   Lalaangan — opens Achievements (achievements.html) as a full-screen popup
   Usage: put data-open-achievements on a link/button, or call
   Lalaangan.openAchievements(). Same iframe + postMessage pattern as
   js/settings-overlay.js.
   ========================================================================== */
(function () {
  var frame = null;
  var opener = null;

  function open() {
    if (frame) return;
    opener = document.activeElement;

    frame = document.createElement('iframe');
    frame.src = 'achievements.html';
    frame.title = 'Achievements';
    var host = document.querySelector('.shell') || document.body;
    frame.style.cssText =
      'position:' + (host === document.body ? 'fixed' : 'absolute') + ';' +
      'inset:0;width:100%;height:100%;border:0;z-index:50;background:transparent;';
    frame.addEventListener('load', function () { frame && frame.focus(); });
    host.appendChild(frame);
  }

  function close() {
    if (!frame) return;
    frame.remove();
    frame = null;
    if (opener && opener.focus) opener.focus();
  }

  window.addEventListener('message', function (event) {
    if (!frame || event.source !== frame.contentWindow) return;
    var data = event.data || {};
    if (data.source === 'lalaangan-achievements' && data.type === 'close') close();
  });

  document.addEventListener('click', function (event) {
    var t = event.target.closest('[data-open-achievements]');
    if (t) { event.preventDefault(); open(); }
  });

  window.Lalaangan = window.Lalaangan || {};
  window.Lalaangan.openAchievements = open;
  window.Lalaangan.closeAchievements = close;
})();
