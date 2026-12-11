/* ==========================================================================
   Lalaangan — level + day streak bar (shared by every screen except Profile)
   Markup: any element with data-status="level" or data-status="streak".
   The values live here only, so every page shows the same numbers.
   Later, call Lalaangan.setStatus({ level: 6 }) from real progress code:
   it saves and updates the page, and other pages pick it up when opened.
   ========================================================================== */
(function () {
  /* Placeholder values. Replace with real saved progress later. */
  var DEFAULTS = { level: 5, streak: 5 };
  var KEY = 'lalaangan_status';

  function load() {
    var status = { level: DEFAULTS.level, streak: DEFAULTS.streak };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved) {
        if (saved.level != null) status.level = saved.level;
        if (saved.streak != null) status.streak = saved.streak;
      }
    } catch (e) { /* storage blocked: use defaults */ }
    return status;
  }

  function render(status) {
    /* Level comes from lifetime steps (js/activity.js), same as Profile and Map */
    var lv = window.Lalaangan.getLevel ? window.Lalaangan.getLevel().level : status.level;
    var text = {
      level: 'Lv ' + lv,
      streak: status.streak + ' day streak'
    };
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = text[el.dataset.status];
    });
  }

  function setStatus(changes) {
    var status = load();
    if (changes.level != null) status.level = changes.level;
    if (changes.streak != null) status.streak = changes.streak;
    try { localStorage.setItem(KEY, JSON.stringify(status)); } catch (e) {}
    render(status);
  }

  /* Another tab changed it: stay in sync */
  window.addEventListener('storage', function (event) {
    if (event.key === KEY) render(load());
  });

  window.Lalaangan = window.Lalaangan || {};
  window.Lalaangan.getStatus = load;
  window.Lalaangan.setStatus = setStatus;

  /* ---- Tap the day streak: the fire bursts out sparks ---- */
  var PARTS = ['🔥', '✨', '🔥', '🧡', '✨', '🔥', '⭐', '🔥'];
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function burst(streak) {
    var fire = streak.firstElementChild;   // the 🔥
    if (fire && fire.animate && !reduceMotion) {
      fire.style.display = 'inline-block';
      fire.animate(
        [{ transform: 'scale(1) rotate(0)' },
         { transform: 'scale(1.7) rotate(-14deg)', offset: 0.3 },
         { transform: 'scale(0.9) rotate(8deg)', offset: 0.6 },
         { transform: 'scale(1) rotate(0)' }],
        { duration: 450, easing: 'ease-out' });
    }
    if (reduceMotion || !streak.animate) return;

    var from = fire ? fire.getBoundingClientRect() : streak.getBoundingClientRect();
    var host = streak.getBoundingClientRect();
    var cx = from.left - host.left + from.width / 2;
    var cy = from.top - host.top + from.height / 2;

    for (var i = 0; i < 12; i++) {
      var p = document.createElement('span');
      p.textContent = PARTS[i % PARTS.length];
      p.setAttribute('aria-hidden', 'true');
      p.style.cssText = 'position:absolute;left:' + cx + 'px;top:' + cy + 'px;' +
        'font-size:' + (10 + Math.random() * 10) + 'px;pointer-events:none;z-index:50;' +
        'margin:-8px 0 0 -8px;line-height:1;';
      streak.appendChild(p);

      var angle = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.5;   // mostly upward fan
      var dist = 36 + Math.random() * 44;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist;
      var anim = p.animate(
        [{ transform: 'translate(0,0) scale(0.4) rotate(0)', opacity: 1 },
         { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.15) rotate(' + (Math.random() * 120 - 60) + 'deg)', opacity: 1, offset: 0.55 },
         { transform: 'translate(' + dx * 1.15 + 'px,' + (dy + 26) + 'px) scale(0.5) rotate(' + (Math.random() * 200 - 100) + 'deg)', opacity: 0 }],
        { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
    if (window.Lalaangan && Lalaangan.playSfx) { try { Lalaangan.playSfx('pet-goal'); } catch (e) {} }
  }

  document.querySelectorAll('.status__streak').forEach(function (el) {
    el.style.position = 'relative';
    el.style.cursor = 'pointer';
    el.style.userSelect = 'none';
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.addEventListener('click', function () { burst(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burst(el); }
    });
  });

  render(load());
  if (window.Lalaangan.onActivity) {
    window.Lalaangan.onActivity(function () { render(load()); });
  }
})();
