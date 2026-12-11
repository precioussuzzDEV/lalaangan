/* ==========================================================================
   Lalaangan — achievements (placeholder data, shared by the profile preview
   and the full Achievements screen). Replace with real progress later.
   done: true = complete · otherwise progress/goal = in progress (0 = locked)
   ========================================================================== */
(function () {
  window.Lalaangan = window.Lalaangan || {};

  Lalaangan.achievementIcons = {
    mountain: '<path d="M3 20l6-10 4 6 3-4 5 8z" fill="currentColor"/><circle cx="16" cy="6" r="2" fill="currentColor"/>',
    paw: '<circle cx="7" cy="9" r="2" fill="currentColor"/><circle cx="12" cy="6" r="2" fill="currentColor"/><circle cx="17" cy="9" r="2" fill="currentColor"/><path d="M12 11c-3 0-5 3-5 5.5S9 20 12 19s5 1 5-2.5S15 11 12 11z" fill="currentColor"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>',
    flame: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.500 1 2 2 2 0-3-1-5 1-9z" fill="currentColor"/>',
    pin: '<path d="M12 22s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.500" fill="#fff7ea"/>',
    wave: '<path d="M2 9c2.500-3 5-3 7.500 0s5 3 7.500 0 3-2 5-1v4c-2-1-3-1-5 1-2.500 3-5 3-7.500 0S4.500 10 2 13z" fill="currentColor"/>',
    moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z" fill="currentColor"/>',
    scroll: '<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9 8h8M9 12h8M9 16h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };

  /* First three are unlocked (artwork in assets/badges/); the rest stay locked. */
  Lalaangan.achievements = [
    { name: "Heritage Keeper",    img: "assets/badges/heritage-keeper.png", done: true, desc: "Learn about Sabah's heritage and keep its stories alive." },
    { name: "Little Wanderer",    img: "assets/badges/little-wanderer.png", done: true, desc: "Take your very first steps exploring Sabah." },
    { name: "Local Legend",       img: "assets/badges/local-legend.png",    done: true, desc: "Become a legend among the creatures of Sabah." },
    { name: "Creature Collector", icon: "star",     progress: 0, goal: 30,  desc: "Collect 30 creatures." },
    { name: "Daily Wanderer",     icon: "flame",    progress: 0, goal: 7,   desc: "Walk 7 days in a row." },
    { name: "Place Finder",       icon: "pin",      progress: 0, goal: 10,  desc: "Visit 10 real-world locations." },
    { name: "Coast Walker",       icon: "wave",     progress: 0, goal: 5,   desc: "Find 5 creatures along the coast." },
    { name: "Night Owl",          icon: "moon",     progress: 0, goal: 1,   desc: "Spot a night-time creature." },
    { name: "Quest Starter",      icon: "scroll",   progress: 0, goal: 1,   desc: "Complete your first quest." },
    { name: "Quest Master",       icon: "scroll",   progress: 0, goal: 20,  desc: "Complete 20 quests." },
    { name: "10K Club",           icon: "mountain", progress: 0, goal: 1,   desc: "Reach Level 2 (10,000 steps)." },
    { name: "Legend Hunter",      icon: "star",     progress: 0, goal: 1,   desc: "Find a legendary creature." },
    { name: "Trail Blazer",       icon: "flame",    progress: 0, goal: 100, desc: "Walk 100 km in total." }
  ];
  /* Sweep a shine across an artwork badge (call on click) */
  Lalaangan.shine = function (root) {
    var hex = root && root.querySelector && root.querySelector(".hex.art");
    if (!hex) return;
    hex.classList.remove("shine", "pop");
    void hex.offsetWidth;            /* restart the animations */
    hex.classList.add("shine", "pop");
  };

  /* "complete" | "progress" | "locked" */
  Lalaangan.achievementState = function (a) {
    if (a.done) return "complete";
    return a.progress > 0 ? "progress" : "locked";
  };

  /* One hexagon badge, same look on both screens */
  Lalaangan.badgeHTML = function (a, gradId) {
    var st = Lalaangan.achievementState(a);
    if (a.img) {
      return '<div class="badge complete art"><div class="hex art"><img src="' + a.img + '" alt="' + a.name + '"><img class="glint" src="' + a.img + '" alt="" aria-hidden="true"></div><small>Complete</small></div>';
    }
    var on = st === "complete";
    var sub = on ? "Complete" : st === "locked" ? "Locked" : "In progress · " + a.progress + "/" + a.goal;
    var bar = st === "progress"
      ? '<div class="mini"><span style="width:' + (a.progress / a.goal * 100) + '%"></span></div>' : "";
    return '' +
      '<div class="badge ' + st + '">' +
        '<div class="hex" style="color:' + (on ? "var(--bg)" : "var(--muted)") + '">' +
          '<svg class="shape" viewBox="0 0 68 76">' +
            '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0" stop-color="#f0a04b"/><stop offset="1" stop-color="#d9822f"/></linearGradient></defs>' +
            '<path d="M34 2 L64 19 V57 L34 74 L4 57 V19 Z" fill="' + (on ? "url(#" + gradId + ")" : st === "locked" ? "rgba(74,52,38,.28)" : "var(--bg-soft)") + '"' +
              ' stroke="' + (on ? "var(--accent)" : st === "locked" ? "rgba(74,52,38,.35)" : "var(--line)") + '" stroke-width="2"/>' +
          '</svg>' +
          (st === "locked" ? "" : '<svg class="ico" viewBox="0 0 24 24">' + Lalaangan.achievementIcons[a.icon] + '</svg>') +
        '</div>' +
        '<b>' + a.name + '</b>' +
        '<small>' + sub + '</small>' + bar +
      '</div>';
  };
})();



