// ---------- Home screen ----------
// Placeholder data. Replace with real tracking / saved progress later.
// Level and day streak live in js/status.js (shared with the other screens).
// "Knowledge of the Day" facts. One shows per day (see pickFact).
const FACTS = [
  "Sabah is known as the Land Below the Wind because it lies south of the main typhoon belt.",
  "A legend tells of Huminodun, a young woman who sacrificed herself to save her people from famine.",
  "The Proboscis monkey is naturally found only on the island of Borneo.",
  "Batu Punggul in Nabawan is associated with a Murut legend about a sacred stone and a supernatural curse.",
  "Borneo is the third-largest island in the world.",
  "The Rafflesia can grow almost one metre in diameter.",
  "Kota Belud is famous for its Bajau horsemen, often called the Cowboys of the East.",
  "Nunuk Ragang, meaning Red Banyan Tree, is remembered as an ancestral homeland in Kadazandusun oral tradition.",
  "Sabah is home to more than 30 indigenous ethnic groups.",
  "The Kinabatangan River is one of Sabah's most important wildlife habitats.",
  "The Bajau Laut have a long-standing maritime culture closely connected to the ocean.",
  "The Tip of Borneo in Kudat marks the northernmost point of Borneo.",
  "Sun bears are the smallest bear species in the world.",
  "A local legend from Kuala Penyu tells of a turtle transformed into stone.",
  "Mount Kinabalu stands at 4,095 metres above sea level.",
  "Some pitcher plants trap insects to obtain nutrients.",
  "Kinabalu Park was Malaysia's first UNESCO World Heritage Site.",
  "Hornbills are important cultural symbols in several communities across Borneo.",
  "Gomantong Caves in Sandakan are famous for their edible swiftlet nests.",
  "Butterflies taste using special sensors on their feet.",
  "Sabah's Rungus communities are known for their traditional longhouses.",
  "Danum Valley is home to some of Sabah's oldest tropical rainforests.",
  "The slow loris is one of the few venomous primates in the world.",
  "Tunku Abdul Rahman Marine Park consists of five islands near Kota Kinabalu.",
  "The name Lahad Datu is commonly explained through Bajau words associated with a place and datu.",
  "Mangrove forests help protect coastlines from erosion.",
  "Sea turtles can travel thousands of kilometres during their lifetime.",
  "Tambunan is known for its beautiful valley landscapes and traditional rice cultivation.",
  "Borneo is shared by three countries: Malaysia, Indonesia and Brunei.",
  "Bats play an important role in pollination and seed dispersal.",
  "Sipadan Island is famous for its incredible marine biodiversity.",
  "The Lotud community of Tuaran has its own traditional beliefs and ritual practices.",
  "Some lizards can glide between trees using special skin membranes.",
  "Bohey Dulang Island features a spectacular volcanic caldera landscape.",
  "Coral reefs support approximately a quarter of all marine species.",
  "Sabah's interior districts are home to diverse Murut communities and rich oral storytelling traditions.",
  "Fungi help recycle nutrients by breaking down dead organic matter.",
  "Tawau Hills Park contains volcanic features within its rainforest landscape.",
  "Sandakan was once the capital of British North Borneo.",
  "Seagrass meadows provide important feeding grounds for dugongs."
];

// One fact per day: the same fact all day, a new one tomorrow (cycles through the list by date).
function pickFact() {
  var now = new Date();
  var dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return FACTS[dayNumber % FACTS.length];
}

// The Home creature is Ombak, the first creature in the Collection (js/collection.js).
// Its name is the nickname the player chose there, or the species name.
// The player picks which creature this is with "Set as Home creature" in the Collection.
const HOME_CREATURE = { id: 0, species: "Vaig", img: "assets/creatures/creature-01.png" };
try {
  var chosen = JSON.parse(localStorage.getItem("lalaangan-home-creature"));
  if (chosen && chosen.img) {
    HOME_CREATURE.id = chosen.id; HOME_CREATURE.species = chosen.species || HOME_CREATURE.species; HOME_CREATURE.img = chosen.img;
  }
} catch (e) {}
// The species stays "Vaig". The name shown by default is the place, unless the player renamed the creature.
function defaultCreatureName() {
  if (/creature-01/.test(HOME_CREATURE.img)) return "Pantai Batu Luang";
  if (/creature-02/.test(HOME_CREATURE.img)) return "Bulatan Kuala Penyu";
  return HOME_CREATURE.species;
}
(function () {
  var pic = document.getElementById("creature-img");
  if (pic && pic.getAttribute("src") !== HOME_CREATURE.img) pic.src = HOME_CREATURE.img;
})();
function homeCreatureName() {
  try {
    var n = (JSON.parse(localStorage.getItem("lalaangan-nicknames")) || {})[HOME_CREATURE.id];
    if (n) return n;
  } catch (e) {}
  return defaultCreatureName();
}

const player = {
  get creature() { return homeCreatureName(); }, mood: "Happy and full of energy",
  hidingM: 300,
  didYouKnow: pickFact(),
};

function renderHome() {
  const act = Lalaangan.getActivity().today; // steps, distance, calories (js/activity.js)
  // Daily goal = the step goal from Settings, shown as distance
  const goalKm = Lalaangan.stepsToKm(Lalaangan.getStepGoal());
  const text = {
    creature: player.creature,
    mood: player.mood,
    hiding: "A creature is hiding " + player.hidingM + " m away",
    distance: act.distanceKm.toFixed(2) + " km",
    steps: act.steps.toLocaleString("en-US"),
    goalText: act.distanceKm.toFixed(2) + " / " + +goalKm.toFixed(2) + " km",
    didYouKnow: player.didYouKnow,
  };
  document.querySelectorAll("[data-field]").forEach((el) => {
    el.textContent = text[el.dataset.field];
  });
  document.getElementById("goal-fill").style.width =
    Math.min(100, (act.distanceKm / goalKm) * 100) + "%";
}
renderHome();
Lalaangan.onActivity(renderHome); // keep Home in sync when steps are added
window.addEventListener("storage", renderHome); // a rename in another frame/tab
window.addEventListener("pageshow", renderHome);

// ---- Daily check in ----
// Tap once a day. Check in on 7 days in a row to reach the reward on day 7; missing a day starts over.
(function () {
  var KEY = "lalaangan-checkin";   // { last: "YYYY-MM-DD", count: 0..7 }
  var DAYS = 7;
  var daysEl = document.getElementById("checkin-days");
  var countEl = document.getElementById("checkin-count");
  if (!daysEl || !countEl) return;

  function ymd(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { last: "", count: 0 }; } catch (e) { return { last: "", count: 0 }; }
  }
  // how many days are lit right now (a missed day resets the run)
  function current(data) {
    var today = ymd(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (data.last === today || data.last === ymd(y)) return data.count;
    return 0;
  }

  function render() {
    var data = load(), doneToday = data.last === ymd(new Date());
    var count = current(data);
    if (count >= DAYS && !doneToday) count = 0;   // a finished week: a new one starts today
    daysEl.innerHTML = "";
    for (var i = 1; i <= DAYS; i++) {
      var b = document.createElement("button");
      b.type = "button";
      // only the next day in the run can be tapped, and only once a day
      var state = i <= count ? "is-done" : (i === count + 1 && !doneToday ? "is-next" : "is-locked");
      b.className = "checkin__day " + state;
      b.disabled = state !== "is-next";
      b.dataset.day = i;
      if (i === DAYS) { b.innerHTML = '<img src="assets/items/kelupis.png" alt="" draggable="false">'; b.setAttribute("aria-label", "Day " + i + ": reward of the week"); }
      else { b.textContent = i; b.setAttribute("aria-label", "Day " + i); }
      daysEl.appendChild(b);
    }
    countEl.textContent = "Day " + count + " of " + DAYS;
  }

  daysEl.addEventListener("click", function (e) {
    var b = e.target.closest(".checkin__day.is-next");
    if (!b) return;
    var data = load(), today = ymd(new Date());
    if (data.last === today) return;
    var count = current(data);
    if (count >= DAYS) count = 0;   // finished a full week: start a new one
    try { localStorage.setItem(KEY, JSON.stringify({ last: today, count: count + 1 })); } catch (err) {}
    if (window.Lalaangan && Lalaangan.playSfx) { try { Lalaangan.playSfx("reward"); } catch (err) {} }
    render();
  });

  render();
  window.addEventListener("pageshow", render);
})();

// ---- Tappable creature (js/creature-tap.js) ----
// Swaps the grey placeholder for the real art once the PNG loads, then makes it react to taps.
(function () {
  var img = document.getElementById("creature-img");
  var ph = document.getElementById("creature-placeholder");
  if (!img || !window.CreatureTap) return; // library or art missing: keep the placeholder

  function ready() {
    if (ph) ph.hidden = true;
    img.hidden = false;
    var s = {};
    try { s = JSON.parse(localStorage.getItem("lalaangan.settings")) || {}; } catch (e) {}
    window.pet = CreatureTap.attach(img, {
      theme: /creature-02/.test(HOME_CREATURE.img) ? "grandpa" : "jelly", // turtle gets its own emotes + calmer reactions
      haptics: s.haptics !== false, // follows the Haptics setting
      onReact: function (name) {
        // each reaction has its own sound (see "pet-" sounds in js/sfx.js); volume handled there
        var sound = name === "stepGoal" || name === "stepGoalHops" || name === "stepGoalGlow" ? "pet-goal" : "pet-" + name;
        if (window.Lalaangan && Lalaangan.playSfx) Lalaangan.playSfx(sound);
      }
    });
  }
  if (img.complete && img.naturalWidth) ready();
  else img.addEventListener("load", ready, { once: true }); // error: stays hidden
})();

// ---- Background scene: put bg1's land under the creature's feet ----
// Scales and moves the sky picture so its grass line sits where the creature stands
// (measured with the page scrolled to the top), still covering the full width.
(function () {
  var LAND = 0.625;   // how far down bg1.png the feet should land (hilltop is at 0.595)
  // Where the feet are inside each picture, as a share of its height (the art has a little empty space below)
  var FEET = { "creature-01": 0.988, "creature-02": 0.947, placeholder: 0.87 };

  var scene = document.querySelector(".home__scene");
  var bg = document.querySelector(".home__bg");
  var wrap = document.querySelector(".creature-wrap");
  var main = document.querySelector(".home__main");
  if (!scene || !bg || !wrap || !main) return;

  function alignScene() {
    var img = document.getElementById("creature-img");
    var ph = document.getElementById("creature-placeholder");
    var real = img && !img.hidden;
    var el = real ? (img.closest(".ct-stage") || img) : ph;   // the tappable stage wraps the img
    if (!el || !scene.offsetHeight) return;

    var key = real ? (HOME_CREATURE.img.match(/creature-\d+/) || ["creature-01"])[0] : "placeholder";
    var feetShare = FEET[key] || 0.97;

    // Resting position of the creature (page scrolled to the top). It is measured from the
    // body block, which never moves, because the creature itself is sticky and shifts when scrolled.
    var body = wrap.parentElement;
    var restTop = body.offsetTop + parseFloat(getComputedStyle(body).paddingTop) +
                  parseFloat(getComputedStyle(wrap).marginTop);
    wrap.style.top = restTop + "px";   // pin it exactly where it already sits
    var feetY = restTop + el.offsetHeight * feetShare;

    var W = scene.offsetWidth;
    var ratio = (bg.naturalWidth && bg.naturalHeight) ? bg.naturalWidth / bg.naturalHeight : 1628 / 2894;
    // tall enough that the sky reaches the top and the picture covers the full width
    var h = Math.max(feetY / LAND, W / ratio);
    var w = h * ratio;

    bg.classList.add("is-aligned");
    bg.style.width = w + "px";
    bg.style.height = h + "px";
    bg.style.left = (W - w) / 2 + "px";
    bg.style.top = feetY - LAND * h + "px";

    // Share this picture position with Collection, Quests and Profile (js/scene-sync.js),
    // as shares of the screen height so it works at any size.
    try {
      var H = scene.offsetHeight;
      localStorage.setItem("lalaangan_scene", JSON.stringify({ h: h / H, top: (feetY - LAND * h) / H }));
    } catch (e) { /* storage blocked: the other screens keep their default */ }
  }

  var img = document.getElementById("creature-img");
  if (img) img.addEventListener("load", function () { requestAnimationFrame(alignScene); });
  bg.addEventListener("load", alignScene);
  window.addEventListener("resize", alignScene);
  window.addEventListener("load", alignScene);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignScene); // header height settles
  alignScene();
})();
// ---- "Did You Know?" text: shrink the font until the box clears the bottom nav ----
(function () {
  var main = document.querySelector(".home__main");
  var text = document.querySelector(".place__text strong");
  var box = document.querySelector(".home .place");
  if (!main || !text || !box) return;

  var MAX = 15, MIN = 9, GAP = 12;   // px: biggest/smallest font, space kept above the nav
  function fit() {
    var size = MAX;
    text.style.fontSize = size + "px";
    // the main area ends where the nav begins
    while (size > MIN && box.getBoundingClientRect().bottom > main.getBoundingClientRect().bottom - GAP) {
      size -= 0.5;
      text.style.fontSize = size + "px";
    }
  }

  var img = document.getElementById("creature-img");
  if (img) img.addEventListener("load", function () { requestAnimationFrame(fit); });
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // Home may be hidden behind the loading screen at first: fit again when it appears or changes size
  if (window.ResizeObserver) new ResizeObserver(fit).observe(main);
  fit();
})();
// Bottom navigation is handled by js/nav.js