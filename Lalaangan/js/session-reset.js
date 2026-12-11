/* ==========================================================================
   Lalaangan — start fresh every time the game is launched
   Runs first, in the outer page (index.html), before any screen loads.
   A browser tab keeps a small marker (sessionStorage) while it is open. When the player
   quits (closes the tab / app) and opens the game again, the marker is gone, so all
   game progress is cleared and a new game starts. Refreshing or moving between screens
   keeps the marker, so nothing is lost mid-game.

   Cleared: steps / distance / calories, level and streak, daily check in, quest claims,
            creature names, Home creature, unlocked turtle, Map position.
   Kept:    Settings (sound, step goal, ...), the player's name and profile picture,
            and the "tutorial already seen" flag.
   To keep or clear something else, edit RESET_KEYS below.
   ========================================================================== */
(function () {
  var MARKER = 'lalaangan-session';
  var RESET_KEYS = [
    'lalaangan_activity',          // steps, distance, calories (js/activity.js)
    'lalaangan_status',            // level, streak (js/status.js)
    'lalaangan-checkin',           // daily check in (js/home.js)
    'lalaangan.quests.claimed',    // claimed quest rewards (js/quests.js)
    'lalaangan-nicknames',         // creature names (js/collection.js)
    'lalaangan-home-creature',     // which creature is on Home / the Map
    'lalaangan-turtle-unlocked',   // the Bulatan Kuala Penyu turtle (js/map.js)
    'lalaangan-map-pos'            // where the character stands on the Map
  ];

  try {
    if (sessionStorage.getItem(MARKER)) return;   // same session: keep everything
    RESET_KEYS.forEach(function (k) { localStorage.removeItem(k); });
    sessionStorage.setItem(MARKER, '1');
  } catch (e) { /* storage blocked: nothing to reset */ }
})();
