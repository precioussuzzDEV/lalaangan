/* ==========================================================================
   Lalaangan — Collection screen
   Plain JavaScript, no libraries. Loaded at the end of collection.html.
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. DATA
   This is the only part you need to edit when you have real creatures.
   Everything below section 2 works off whatever is in here.
   -------------------------------------------------------------------------- */

/* Shown on a locked creature until the player finds it */
const CLUE = 'Keep exploring Kuala Penyu to discover this creature.';

/* The 30 creatures.
   discovered: a date string means the player has it; null means still locked.
   Delete a date to lock a creature, add one to unlock it. */
const CREATURES = [
  { name: 'Vaig',     element: 'Vaig',    defaultName: 'Pantai Batu Luang', discovered: '2026-10-02', condition: 'Appears at sunrise',
    img: 'assets/creatures/creature-01.png',   /* real artwork; add img to any other creature the same way */
    origin: 'Batu Luang Beach, Kuala Penyu, Sabah',
    description: 'A calm, blue jellyfish with fins and legs. It loves exploring the land, taking slow strolls and discovering new places at its own pace.',
    story: 'Local legend tells of a newlywed couple who took shelter in Batu Luang\'s cave during a storm. The cave collapsed, trapping the bride inside and separating the couple. Some say her cries can still be heard at night.' },
  { name: 'Vaig',     element: 'Vaig',    defaultName: 'Bulatan Kuala Penyu', discovered: '2026-10-03', condition: 'Reach Bulatan Kuala Penyu on the Map',
    clue: 'A stone turtle watches over the town roundabout. Find Bulatan Kuala Penyu on the Map.',   /* shown while locked */
    img: 'assets/creatures/creature-02.png',
    origin: 'Bulatan Kuala Penyu, Sabah',
    description: 'A buff, workout-loving grandpa turtle who never skips leg day! With a rock-solid shell and muscles to match, he may be old, but he\'s still stronger than most youngsters.',
    story: 'Kuala Penyu got its name from a rock at the mouth of Sungai Sitompok that resembles a turtle. The rock is said to have served as a familiar landmark for local fishermen.' },
  { name: 'Sarup',    element: 'Sarup',  discovered: null, condition: 'Only appears after rain' },
  { name: 'Tapui',    element: 'Tapui',  discovered: null, condition: 'Appears in the evening' },
  { name: 'Tana',     element: 'Tana',      discovered: null, condition: 'Keep a 5 day walking streak' },
  { name: 'Vaig',     element: 'Vaig', discovered: null, condition: 'Reach a milestone reward' },

  { name: 'Bakau',     discovered: '2026-10-04', condition: 'Appears at sunrise' },
  { name: 'Nipah',     discovered: '2026-10-06', condition: 'Walk 3 km in one day' },
  { name: 'Belanak',   discovered: '2026-10-10', condition: 'Only appears after rain' },
  { name: 'Kepiting',   discovered: null,         condition: 'Appears in the evening' },
  { name: 'Lumpur',       discovered: null,         condition: 'Keep a 5 day walking streak' },
  { name: 'Siput',  discovered: null,         condition: 'Reach a milestone reward' },

  { name: 'Pasar',     discovered: '2026-10-07', condition: 'Appears at sunrise' },
  { name: 'Lampu',     discovered: '2026-10-08', condition: 'Walk 3 km in one day' },
  { name: 'Kopi',   discovered: '2026-10-11', condition: 'Only appears after rain' },
  { name: 'Jalan',   discovered: null,         condition: 'Appears in the evening' },
  { name: 'Kedai',       discovered: null,         condition: 'Keep a 5 day walking streak' },
  { name: 'Menara',  discovered: null,         condition: 'Reach a milestone reward' },

  { name: 'Padi',     discovered: '2026-10-09', condition: 'Appears at sunrise' },
  { name: 'Sawah',     discovered: '2026-10-12', condition: 'Walk 3 km in one day' },
  { name: 'Kerbau',   discovered: null,         condition: 'Only appears after rain' },
  { name: 'Tuai',   discovered: null,         condition: 'Appears in the evening' },
  { name: 'Embun',       discovered: null,         condition: 'Keep a 5 day walking streak' },
  { name: 'Bijan',  discovered: null,         condition: 'Reach a milestone reward' },

  { name: 'Rimba',     discovered: null,         condition: 'Appears at sunrise' },
  { name: 'Pakis',     discovered: null,         condition: 'Walk 3 km in one day' },
  { name: 'Rusa',   discovered: null,         condition: 'Only appears after rain' },
  { name: 'Kabus',   discovered: null,         condition: 'Appears in the evening' },
  { name: 'Akar',       discovered: null,         condition: 'Keep a 5 day walking streak' },
  { name: 'Burung',  discovered: null,         condition: 'Reach a milestone reward' }
];

/* Only this many undiscovered creatures are shown (as shadows); the rest stay hidden */
const MAX_LOCKED = 4;
const SHADOW_ART = ['assets/creatures/creature-shadow.png'];
(function () {
  let locked = 0;
  /* The turtle (creature-02) is a Map reward: it is unlocked by arriving at Bulatan Kuala Penyu.
     js/map.js stores the unlock date under this key. Until then it shows as a shadow. */
  const turtle = CREATURES.filter(function (c) { return /creature-02/.test(c.img || ''); })[0];
  if (turtle) {
    turtle.reward = true;
    let unlocked = null;
    try { unlocked = localStorage.getItem('lalaangan-turtle-unlocked'); } catch (e) {}
    turtle.discovered = unlocked || null;
  }
  /* Until real artwork exists, a creature without a PNG counts as undiscovered */
  CREATURES.forEach(function (c) { if (!c.img) c.discovered = null; });
  const keep = CREATURES.filter(function (c) {
    if (c.discovered || c.reward) return true;   // the reward creature is always listed, so ids never shift
    locked++;
    return locked <= MAX_LOCKED;
  });
  CREATURES.length = 0;
  keep.forEach(function (c) { CREATURES.push(c); });
})();

/* Give every creature an id so a card can point back to it */
CREATURES.forEach(function (creature, index) { creature.id = index; });


/* --------------------------------------------------------------------------
   2. STATE AND HELPERS
   -------------------------------------------------------------------------- */

let activeFilter = 'all';            /* 'all' | 'found' | 'locked' */
let lastFocused = null;              /* so focus returns when the sheet closes */
let currentId = null;                /* creature shown in the sheet */
let renaming = false;                /* true while the rename box is open */

/* Nicknames chosen by the player: { creatureId: 'Name' }.
   The creature's own name in CREATURES is its species and never changes. */
const NICKNAME_KEY = 'lalaangan-nicknames';
const NICKNAME_MAX = 20;

function loadNicknames() {
  try { return JSON.parse(localStorage.getItem(NICKNAME_KEY)) || {}; }
  catch (e) { return {}; }
}

let nicknames = loadNicknames();

/* The name shown by default is defaultName (the place); the species (creature.name) stays as it is.
   A nickname the player chooses replaces it. */
function baseName(creature) {
  return creature.defaultName || creature.name;
}

function displayName(creature) {
  return nicknames[creature.id] || baseName(creature);
}

function setNickname(creature, text) {
  const clean = text.trim().slice(0, NICKNAME_MAX);
  if (clean && clean !== baseName(creature)) nicknames[creature.id] = clean;
  else delete nicknames[creature.id];
  try { localStorage.setItem(NICKNAME_KEY, JSON.stringify(nicknames)); }
  catch (e) { /* storage blocked: the name lasts until the page is closed */ }
}

/* The creature shown on the Home screen. Home (js/home.js) reads the same key. */
const HOME_KEY = 'lalaangan-home-creature';

function homeChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(HOME_KEY));
    if (saved && CREATURES[saved.id] && CREATURES[saved.id].img === saved.img) return saved;
  } catch (e) {}
  return { id: 0, img: CREATURES[0].img };   /* default: the first creature */
}

function setHomeCreature(creature) {
  try { localStorage.setItem(HOME_KEY, JSON.stringify({ id: creature.id, img: creature.img, species: creature.name })); }
  catch (e) { /* storage blocked: Home keeps its current creature */ }
}

const el = {
  count:    document.getElementById('count'),
  chips:    document.getElementById('chips'),
  grid:     document.getElementById('grid'),
  overlay:  document.getElementById('overlay'),
  sheet:    document.getElementById('sheet')
};

function isFound(creature) {
  return Boolean(creature.discovered);
}

function foundCount() {
  return CREATURES.filter(isFound).length;
}

/* Escape text before putting it into HTML, so a creature name with an
   apostrophe or a < sign can never break the page. */
function esc(text) {
  return String(text).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}

function formatDate(iso) {
  const date = new Date(iso + 'T00:00:00');
  if (isNaN(date)) return iso;
  return date.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
}


/* --------------------------------------------------------------------------
   3. CREATURE ARTWORK
   Placeholder art drawn in SVG. When your real sprites are ready, replace the
   whole function body with something like:
       return '<img src="art/' + creature.name + '.png" width="' + size + '">';
   -------------------------------------------------------------------------- */

function art(creature, size) {
  const locked = !isFound(creature);
  const fill = locked ? 'var(--sil)' : '#d4a55f';
  const height = Math.round(size * 92 / 80);

  /* Real artwork: a creature with an img (and already discovered) shows its PNG */
  if (creature.img && !locked) {
    return '<img src="' + creature.img + '" alt="" width="' + size + '" height="' + height + '"' +
      ' style="object-fit:contain" draggable="false">';
  }

  /* Undiscovered: a black shadow of a creature, no details */
  if (locked) {
    const shadow = SHADOW_ART[creature.id % SHADOW_ART.length];
    return '<img src="' + shadow + '" alt="" width="' + size + '" height="' + height + '"' +
      ' style="object-fit:contain;filter:brightness(0);opacity:.35" draggable="false">';
  }

  const eyes = locked ? '' :
    '<circle cx="35" cy="24" r="2.3" fill="#1a1a1a"/>' +
    '<circle cx="46" cy="24" r="2.3" fill="#1a1a1a"/>';

  const mark = locked ?
    '<text x="40" y="40" text-anchor="middle" font-size="22" font-weight="600" fill="var(--sil-mark)">?</text>' : '';

  return '' +
    '<svg viewBox="0 0 80 92" width="' + size + '" height="' + height + '" aria-hidden="true">' +
      '<g transform="rotate(3 40 40)"><rect x="25" y="8" width="30" height="46" rx="3" fill="' + fill + '"/></g>' +
      '<path d="M26 28 Q14 28 12 42" stroke="' + fill + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M54 28 Q66 28 68 42" stroke="' + fill + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<rect x="31" y="54" width="5" height="14" fill="' + fill + '"/>' +
      '<rect x="46" y="54" width="5" height="14" fill="' + fill + '"/>' +
      '<rect x="28" y="66" width="11" height="5" rx="2.5" fill="' + fill + '"/>' +
      '<rect x="43" y="66" width="11" height="5" rx="2.5" fill="' + fill + '"/>' +
      eyes + mark +
    '</svg>';
}


/* --------------------------------------------------------------------------
   4. RENDERING
   -------------------------------------------------------------------------- */

function renderHeader() {
  const found = foundCount();
  const total = CREATURES.length;

  el.count.textContent = found + ' / ' + total + ' discovered';
}

function cardHTML(creature) {
  const found = isFound(creature);
  const clue = creature.clue || CLUE;

  const label = found
    ? displayName(creature)
    : 'Undiscovered creature. ' + clue;

  return '' +
    '<button type="button" class="card ' + (found ? 'is-found' : 'is-locked') + '"' +
      ' data-id="' + creature.id + '"' +
      ' aria-label="' + esc(label) + '">' +
      art(creature, 76) +
      '<span class="name">' + (found ? esc(displayName(creature)) : 'Undiscovered') + '</span>' +
      (found ? '<span class="card-species">Species: ' + esc(creature.name) + '</span>' : '') +
      (found ? '' : '<span class="clue">' + esc(clue) + '</span>') +
    '</button>';
}

function renderGrid() {
  let list = CREATURES;
  if (activeFilter === 'found')  list = CREATURES.filter(isFound);
  if (activeFilter === 'locked') list = CREATURES.filter(function (c) { return !isFound(c); });

  el.grid.innerHTML = list.length
    ? list.map(cardHTML).join('')
    : '<p class="empty">No creatures match these filters.</p>';
}

function render() {
  renderHeader();
  renderGrid();
}


/* --------------------------------------------------------------------------
   5. DETAIL SHEET
   -------------------------------------------------------------------------- */

function sheetHTML(creature) {
  const found = isFound(creature);
  const clue = creature.clue || CLUE;

  let html =
    '<button type="button" class="sheet-close" data-close aria-label="Close">&times;</button>' +
    '<div class="sheet-art">' + art(creature, 112) + '</div>';

  if (!found) {
    html +=
      '<h2>Undiscovered creature</h2>' +
      '<div class="clue-box"><b>Clue:</b> ' + esc(clue) + '</div>' +
      '<p class="label">Condition</p>' +
      '<p class="value">' + esc(creature.condition) + '</p>' +
      '<button type="button" class="sheet-btn" data-tab="map">Open map</button>';   /* js/nav.js slides to the Map */
    return html;
  }

  const nameBlock = renaming
    ? '<form class="rename-form" data-rename-form>' +
        '<input class="rename-input" name="nickname" maxlength="' + NICKNAME_MAX + '"' +
          ' value="' + esc(displayName(creature)) + '" aria-label="Creature name" autocomplete="off">' +
        '<button type="submit" class="rename-save">Save</button>' +
        '<button type="button" class="rename-cancel" data-rename-cancel>Cancel</button>' +
      '</form>'
    : '<div class="name-row">' +
        '<h2>' + esc(displayName(creature)) + '</h2>' +
        '<button type="button" class="rename-btn" data-rename aria-label="Rename creature">&#9998;</button>' +
      '</div>';

  html +=
    nameBlock +
    '<p class="species">Species: ' + esc(creature.name) + '</p>' +

    '<p class="label">Origin</p>' +
    '<p class="value">' + esc(creature.origin || 'Kuala Penyu, Sabah') + '</p>' +

    '<p class="label">Description</p>' +
    '<p class="value">' + esc(creature.description || 'Placeholder description for ' + displayName(creature) +
      '. Replace this with one or two lines about the creature.') + '</p>' +

    '<p class="label">Local story</p>' +
    '<p class="value">' + esc(creature.story || 'Placeholder legend. Replace this with a real story or fact ' +
      'about this part of Kuala Penyu.') + '</p>' +

    '<p class="label">Discovered</p>' +
    '<p class="value">' + esc(formatDate(creature.discovered)) + '</p>';

  /* Choose which creature shows on the Home screen */
  if (creature.img) {
    const isHome = homeChoice().id === creature.id;
    html += '<button type="button" class="sheet-btn" data-set-home' + (isHome ? ' disabled' : '') + '>' +
      (isHome ? 'Current Companion' : 'Set as Companion') + '</button>';
  }

  return html;
}

function openSheet(id) {
  const creature = CREATURES[id];
  if (!creature) return;

  lastFocused = document.activeElement;
  currentId = id;
  renaming = false;

  el.sheet.innerHTML = sheetHTML(creature);
  el.sheet.scrollTop = 0;
  el.sheet.classList.add('is-open');
  el.overlay.classList.add('is-open');

  /* Stop the grid behind the sheet from scrolling while it is open */
  document.body.classList.add('sheet-open');

  /* preventScroll keeps the page behind from jumping when focus moves */
  const close = el.sheet.querySelector('.sheet-close');
  if (close) close.focus({ preventScroll: true });
}

/* Redraw the open sheet, keeping its scroll position, then focus something useful */
function refreshSheet() {
  const scroll = el.sheet.scrollTop;
  el.sheet.innerHTML = sheetHTML(CREATURES[currentId]);
  el.sheet.scrollTop = scroll;

  const target = renaming
    ? el.sheet.querySelector('.rename-input')
    : el.sheet.querySelector('.rename-btn');
  if (target) target.focus({ preventScroll: true });
  if (renaming && target) target.select();
}

function closeSheet() {
  renaming = false;
  el.sheet.classList.remove('is-open');
  el.overlay.classList.remove('is-open');
  document.body.classList.remove('sheet-open');
  if (lastFocused) lastFocused.focus({ preventScroll: true });
}


/* --------------------------------------------------------------------------
   6. EVENTS
   One listener on the document handles every click, so cards redrawn by
   renderGrid() keep working without re-attaching anything.
   -------------------------------------------------------------------------- */

document.addEventListener('click', function (event) {

  const chip = event.target.closest('[data-filter]');
  if (chip) {
    activeFilter = chip.dataset.filter;
    el.chips.querySelectorAll('button').forEach(function (button) {
      button.classList.toggle('on', button === chip);
    });
    renderGrid();
    return;
  }

  if (event.target.closest('[data-set-home]')) {
    setHomeCreature(CREATURES[currentId]);
    refreshSheet();
    return;
  }

  if (event.target.closest('[data-rename]')) {
    renaming = true;
    refreshSheet();
    return;
  }

  if (event.target.closest('[data-rename-cancel]')) {
    renaming = false;
    refreshSheet();
    return;
  }

  if (event.target.closest('[data-close]')) {
    closeSheet();
    return;
  }

  const card = event.target.closest('[data-id]');
  if (card) {
    openSheet(Number(card.dataset.id));
  }
});

document.addEventListener('submit', function (event) {
  if (!event.target.matches('[data-rename-form]')) return;
  event.preventDefault();
  setNickname(CREATURES[currentId], event.target.elements.nickname.value);
  renaming = false;
  refreshSheet();
  renderGrid();
});

document.addEventListener('keydown', function (event) {
  if (event.key !== 'Escape') return;
  if (renaming) {            /* first Escape only closes the rename box */
    renaming = false;
    refreshSheet();
  } else {
    closeSheet();
  }
});


/* --------------------------------------------------------------------------
   7. START
   -------------------------------------------------------------------------- */

render();