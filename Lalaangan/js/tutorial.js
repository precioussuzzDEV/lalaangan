/* ==========================================================================
   Lalaangan — short first-time tutorial (Home screen)
   Shows once, right after the loading screen. Saved under "lalaangan-tutorial-seen".
   To see it again: run  Lalaangan.showTutorial()  in the console,
   or clear that key in localStorage.
   ========================================================================== */
(function () {
  var KEY = 'lalaangan-tutorial-seen';
  var STEPS = [
    { icon: '👋', title: 'Welcome to Lalaangan!',
      text: 'Walk around Kuala Penyu with your creature. Every step you take counts.' },
    { icon: '👣', title: 'Walk to level up',
      text: 'Your steps fill the daily goal and level you up. Keep your day streak going 🔥' },
    { icon: '🐢', title: 'Meet your creature',
      text: 'Tap your creature to play with it. Open the Collection to find new friends and rename them.' },
    { icon: '🗺️', title: 'Explore the Map',
      text: 'Visit real places like Bulatan Kuala Penyu to check in and unlock rewards. Quests give you goals along the way.' }
  ];

  var host, step = 0;

  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  function addStyle() {
    if (document.getElementById('tutorial-style')) return;
    var s = document.createElement('style');
    s.id = 'tutorial-style';
    s.textContent =
      '.tut{position:absolute;inset:0;z-index:60;display:grid;place-items:center;padding:24px;' +
        'background:rgba(20,12,6,.7);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
        'font-family:"Nunito",system-ui,sans-serif}' +
      '.tut[hidden]{display:none}' +
      /* slow fade in: the dark blur first, then the box a moment later */
      '.tut{animation:tut-fade 1.4s ease-out both}' +
      '.tut__box{animation:tut-fade 1.2s ease-out .5s both}' +
      '@keyframes tut-fade{from{opacity:0}to{opacity:1}}' +
      '@media (prefers-reduced-motion:reduce){.tut,.tut__box{animation:none}}' +
      '.tut__box{width:100%;max-width:320px;text-align:center;padding:22px 20px 18px;border-radius:24px;' +
        'background:#fff7ea;color:#4a3426}' +
      '.tut__icon{font-size:44px;line-height:1}' +
      '.tut__title{margin:10px 0 6px;font-size:20px;font-weight:800}' +
      '.tut__text{margin:0;font-size:14px;line-height:1.45;color:#8c7561;min-height:62px}' +
      '.tut__dots{display:flex;justify-content:center;gap:6px;margin:14px 0}' +
      '.tut__dots i{width:8px;height:8px;border-radius:50%;background:#e4cfae}' +
      '.tut__dots i.on{background:#ffa72b}' +
      '.tut__row{display:flex;gap:10px;justify-content:center;align-items:center}' +
      /* both buttons: the glossy game button from Quests (.btn-claim) */
      /* ".tut " in front of each selector so these beat Home's ".home button" reset (which strips button backgrounds/borders) */
      '.tut .tut__skip,.tut .tut__next{padding:10px 18px;box-sizing:border-box;font-family:inherit;font-size:14px;font-weight:800;' +
        'border-radius:14px;cursor:pointer;transition:transform .08s,box-shadow .08s}' +
      /* Skip: tan, same as Cancel in Settings */
      '.tut .tut__skip{color:#4a3426;background:linear-gradient(180deg,#f1e2c8 0%,#e4cfae 62%,#cdb48e 62%,#c2a67c 100%);' +
        'border:3px solid #7a5c3e;box-shadow:0 4px 0 #7a5c3e}' +
      '.tut .tut__skip:active{transform:translateY(3px);box-shadow:0 1px 0 #7a5c3e}' +
      '.tut .tut__skip[hidden]{display:none}' +
      /* Next: exactly the "Claim Creature" button from the Map (css/map.css .primary) */
      '.tut .tut__next{color:#582b14;background:linear-gradient(180deg,#a3e0f2 0%,#67c9e8 62%,#4db3d4 62%,#3fa3c6 100%);' +
        'border:3px solid #1f5f78;box-shadow:0 4px 0 #1f5f78}' +
      '.tut .tut__next:active{transform:translateY(3px);box-shadow:0 1px 0 #1f5f78}';
    document.head.appendChild(s);
  }

  function render() {
    var s = STEPS[step], last = step === STEPS.length - 1;
    host.querySelector('.tut__icon').textContent = s.icon;
    host.querySelector('.tut__title').textContent = s.title;
    host.querySelector('.tut__text').textContent = s.text;
    host.querySelector('.tut__next').textContent = last ? "Let's go!" : 'Next';
    host.querySelector('.tut__skip').hidden = last;
    host.querySelectorAll('.tut__dots i').forEach(function (d, i) { d.classList.toggle('on', i === step); });
  }

  function close() { markSeen(); if (host) host.hidden = true; }

  function show() {
    addStyle();
    var parent = document.querySelector('.home__inner') || document.body;
    if (!host) {
      host = document.createElement('div');
      host.className = 'tut';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.setAttribute('aria-label', 'How to play');
      host.innerHTML =
        '<div class="tut__box">' +
          '<div class="tut__icon" aria-hidden="true"></div>' +
          '<h2 class="tut__title"></h2>' +
          '<p class="tut__text"></p>' +
          '<div class="tut__dots" aria-hidden="true">' + STEPS.map(function () { return '<i></i>'; }).join('') + '</div>' +
          '<div class="tut__row">' +
            '<button type="button" class="tut__skip">Skip</button>' +
            '<button type="button" class="tut__next"></button>' +
          '</div>' +
        '</div>';
      host.querySelector('.tut__skip').addEventListener('click', close);
      host.querySelector('.tut__next').addEventListener('click', function () {
        if (step >= STEPS.length - 1) close(); else { step++; render(); }
      });
      parent.appendChild(host);
    }
    step = 0;
    host.hidden = false;
    render();
    host.querySelector('.tut__next').focus();
  }

  window.Lalaangan = window.Lalaangan || {};
  window.Lalaangan.showTutorial = show;

  if (seen()) return;
  // wait until Home appears (after the loading screen), then show it once
  var next = document.getElementById('next-screen');
  if (!next) return;
  if (next.classList.contains('is-visible')) { show(); return; }
  var obs = new MutationObserver(function () {
    if (next.classList.contains('is-visible')) { obs.disconnect(); setTimeout(show, 600); }
  });
  obs.observe(next, { attributes: true, attributeFilter: ['class'] });
})();
