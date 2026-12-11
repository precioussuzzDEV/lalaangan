/* Lalaangan · Map screen · MapLibre GL JS version
   - Real OpenStreetMap streets (CARTO Positron vector style, free, no API key)
   - Play area: everything within 5 km of Batu Luang Beach and of Bulatan Kuala Penyu
   - Joystick / WASD / arrow keys move the player (lat/lng); the map follows and the
     companion sprite stays in the middle of the screen
   - Filter chips: Creatures · Community (SDG 11) · Health spots (SDG 3)
   - Walk near a pin (or tap it) to open its info popup; check in for steps/quest progress
   - Edit PLACES below to put every pin on its exact coordinates */
(() => {
  'use strict';

  // ---------- The two anchors (from your Google Maps links) ----------
  // MapLibre order is [longitude, latitude]; Google Maps shows latitude first.
  const BEACH   = [115.5240646, 5.5244952];  // Pantai Batu Luang
  const BULATAN = [115.5540239, 5.4989068];  // Bulatan Kuala Penyu
  const AREA_RADIUS_M = 5000;                // play area around each anchor

  // ---------- Tuning ----------
  const STYLE_URL = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'; // light, fits the cream theme
  const DEMO_SPEED_PX = 90;     // joystick speed in SCREEN pixels/second: looks the same at every zoom level
  const NEAR_M = 45;            // how close you must be to discover / check in
  const STEP_M = 0.75;
  const CAM_Y = 0.44;           // the player stands at 44% of the screen height
  const STEP_GOAL = Lalaangan.getStepGoal(), HEALTH_GOAL = 3; // goal comes from Settings
  const ZOOM_MIN = 12.5, ZOOM_MAX = 18, ZOOM_START = 16;
  const PLAYER_SCALE = 3;

  // ---------- Geo helpers ----------
  const M_PER_DEG_LAT = 111320;
  const mPerDegLng = lat => 111320 * Math.cos(lat * Math.PI / 180);
  const distM = (a, b) => {                  // good enough for a few km
    const dx = (a[0] - b[0]) * mPerDegLng((a[1] + b[1]) / 2);
    const dy = (a[1] - b[1]) * M_PER_DEG_LAT;
    return Math.hypot(dx, dy);
  };
  const offset = (p, eastM, northM) => [p[0] + eastM / mPerDegLng(p[1]), p[1] + northM / M_PER_DEG_LAT];
  const inArea = p => distM(p, BEACH) <= AREA_RADIUS_M || distM(p, BULATAN) <= AREA_RADIUS_M;
  function circle(center, radiusM, n = 96) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2;
      pts.push(offset(center, Math.cos(a) * radiusM, Math.sin(a) * radiusM));
    }
    return { type: 'Feature', geometry: { type: 'LineString', coordinates: pts } };
  }

  // ---------- Places ----------
  // ll = [lng, lat]. "REAL" ones come from your Google Maps links.
  // "≈" ones were placed by measuring a screenshot (about 4.5 m per pixel), so they sit
  // near the right spot but are not exact. To fix one: right-click the spot in Google Maps,
  // click the coordinates at the top of the menu (copies "lat, lng"), then write it here as
  // [lng, lat], i.e. swap the two numbers.
  const PLACES = [
    // --- Community (SDG 11) ---
    { id: 'bulatan', type: 'landmark', name: 'Bulatan Kuala Penyu', ll: BULATAN,                       // REAL
      text: 'The town roundabout where the A7 meets Kuala Penyu. Clear crossings and slow traffic here keep the town centre safe for people on foot.' },
    { id: 'rumbia', type: 'landmark', name: 'Rumbia Information Centre', ll: offset(BEACH, 2194, -3012), // ≈
      text: 'Rumbia is the sago palm, a big part of local food and craft. Places like this keep that knowledge alive for the next generation.' },
    { id: 'cafe', type: 'landmark', name: 'Batu Luang Cafe', ll: offset(BEACH, 240, 89),                // ≈
      text: 'A local cafe by the beach. Spending at small local businesses keeps money in the community.' },
    { id: 'church', type: 'landmark', name: 'St. Catherine of Siena Church', ll: offset(BEACH, 1411, -2848), // ≈
      text: 'A community gathering place. Shared spaces like this hold a village together through festivals and hard times.' },
    { id: 'gorowot', type: 'landmark', name: 'Kg. Gorowot Keludup', ll: offset(BEACH, 1326, -1887),     // ≈
      text: 'A village on the road between the coast and the A7. Roads like this connect villages to school, clinic and market.' },

    // --- Health spots (SDG 3) ---
    { id: 'beach', type: 'health', name: 'Batu Luang Beach', ll: BEACH,                                 // REAL
      text: 'A walk on the sand at Batu Luang. Walking on sand works your legs harder than pavement. Go early or near sunset to avoid the heat.' },
    { id: 'green', type: 'health', name: 'Green Rest Spot', ll: offset(BEACH, 1535, -1682),             // ≈
      text: 'A shady stop along Jalan Kasugira. Rest, drink water and stretch for a few minutes before you keep walking.' },
    { id: 'townwalk', type: 'health', name: 'Town Walk Start', ll: offset(BULATAN, -90, 60),             // ≈
      text: 'Start a short loop around the town centre. Ten minutes of walking after a meal is good for your heart and blood sugar.' },

    // --- Creatures ---
    { id: 'lumpit', type: 'creature', name: 'Lumpit', ll: offset(BEACH, 70, -25), hint: 'Something splashes between the rocks at Batu Luang.',
      text: 'A small water creature that hides between the beach rocks at dusk. Added to your collection.' },
    { id: 'siriban', type: 'creature', name: 'Siriban', ll: offset(BEACH, 230, 20), hint: 'Footprints on the sand where the tide turns.',
      text: 'Siriban collects shells along the shore. Join a beach clean-up and you might spot one. Added to your collection.' },
    { id: 'tobuk', type: 'creature', name: 'Tobuk', ll: offset(BEACH, 1350, -650), hint: 'Bubbles in the drain beside the kampung road.',
      text: 'Tobuk only lives in clean water. Keeping rubbish out of drains and streams keeps it around. Added to your collection.' },
  ];
  const TAGS = { landmark: 'SDG 11 · Community', health: 'SDG 3 · Health spot', creature: 'Creature' };

  // ---------- Turtle reward: arriving at Bulatan Kuala Penyu unlocks it in the Collection ----------
  const TURTLE_KEY = 'lalaangan-turtle-unlocked';   // js/collection.js reads this key
  const turtleUnlocked = () => { try { return !!localStorage.getItem(TURTLE_KEY); } catch (e) { return false; } };
  const isReward = p => p.id === 'bulatan' && !turtleUnlocked();
  // Already got the turtle (even on an earlier visit): Bulatan needs no second check-in
  if (turtleUnlocked()) PLACES.forEach(p => { if (p.id === 'bulatan') p.done = true; });

  // ---------- DOM ----------
  const $ = id => document.getElementById(id);
  const app = $('app'), pcanvas = $('player'), pctx = pcanvas.getContext('2d');
  const stick = $('stick'), knob = $('knob');
  const ui = {
    steps: $('steps'), km: $('km'), found: $('found'),
    sheet: $('sheet'), sTag: $('sTag'), sTitle: $('sTitle'), sText: $('sText'), sDist: $('sDist'), sBtn: $('sBtn'),
    sClose: $('sheetClose'), quest: $('quest'), level: $('level'), toast: $('toast'), mode: $('modePill'),
  };

  // ---------- State ----------
  // start halfway between Town Walk Start and Bulatan Kuala Penyu: [lng, lat]
  const startA = PLACES.find(p => p.id === 'townwalk').ll, startB = PLACES.find(p => p.id === 'bulatan').ll;
  let pos = [(startA[0] + startB[0]) / 2, (startA[1] + startB[1]) / 2];
  // Remember where the character stands, so going to another screen and back doesn't reset it
  const POS_KEY = 'lalaangan-map-pos';
  try {
    const saved = JSON.parse(localStorage.getItem(POS_KEY));
    if (Array.isArray(saved) && saved.length === 2 && isFinite(saved[0]) && isFinite(saved[1]) && inArea(saved)) pos = saved;
  } catch (e) {}
  const savePos = () => { try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) {} };
  window.addEventListener('pagehide', savePos);
  let steps = Lalaangan.getActivity().today.steps, healthDone = 0, questDone = false;
  let filter = 'all';
  // Player character = the Companion picked in the Collection (same key Home uses).
  // creature-02 is the turtle; anything else uses the jellyfish sheet.
  let companionImg = '';
  try { companionImg = (JSON.parse(localStorage.getItem('lalaangan-home-creature')) || {}).img || ''; } catch (e) {}
  const player = new JellySprite(
    /creature-02/.test(companionImg) && turtleUnlocked()
      ? 'assets/creatures/lalaangan-turtle-8bit.png'
      : 'assets/creatures/lalaangan-jelly-8bit.png', 24);
  let moveX = 0, moveY = 0;   // movement this frame, drives the sprite animation
  let open = null;            // place shown in the popup
  const autoShown = new Set();
  const joy = { x: 0, y: 0 };
  const keys = new Set();
  let cw = 0, ch = 0, dpr = 1;

  const visible = p => filter === 'all' || p.type === filter;
  const distTo = p => distM(pos, p.ll);

  // ---------- Map ----------
  const padLng = 5300 / mPerDegLng(5.51), padLat = 5300 / M_PER_DEG_LAT;
  const bounds = [
    [Math.min(BEACH[0], BULATAN[0]) - padLng, Math.min(BEACH[1], BULATAN[1]) - padLat],
    [Math.max(BEACH[0], BULATAN[0]) + padLng, Math.max(BEACH[1], BULATAN[1]) + padLat],
  ];
  const map = new maplibregl.Map({
    container: 'map',
    style: STYLE_URL,
    center: pos,
    zoom: ZOOM_START,
    minZoom: ZOOM_MIN,
    maxZoom: ZOOM_MAX,
    maxBounds: bounds,
    dragPan: false,            // the joystick moves the player; the map follows
    dragRotate: false,
    doubleClickZoom: false,
    keyboard: false,
    attributionControl: { compact: true },
    fadeDuration: 0,                                   // no label fade work while moving
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), // sharp enough, much lighter on phones
  });
  map.touchZoomRotate.disableRotation();
  map.scrollZoom.enable({ around: 'center' });
  map.touchZoomRotate.enable({ around: 'center' });

  const followPadding = () => ({ top: 0, left: 0, right: 0, bottom: ch * (1 - 2 * CAM_Y) });
  const applyPadding = () => map.setPadding(followPadding());   // only when the screen size changes
  const follow = () => map.jumpTo({ center: pos });

  // ---------- Cozy look: recolour the base style (green land, warm roads, soft water) ----------
  const COZY = {
    land:     '#d5e6b6',   // soft sage green
    grass:    '#c3dd9f',   // lawns, farmland
    wood:     '#a9cf8b',   // forest and parks, a bit deeper
    water:    '#a8d8e8',
    sand:     '#f3deae',
    building: '#ecd2a8', buildingLine: '#d9b88a',
    road:     '#fffaf0', roadEdge: '#e6d2ab', roadMajor: '#fde3b0', roadMajorEdge: '#e8c78a',
    text:     '#4a3426', halo: '#fff7ea',
  };
  function cozify() {
    const set = (id, prop, val) => { try { map.setPaintProperty(id, prop, val); } catch (_) {} };
    for (const l of map.getStyle().layers) {
      const id = l.id.toLowerCase();
      if (l.type === 'background') {
        set(l.id, 'background-color', COZY.land);
      } else if (l.type === 'fill') {
        if (id.includes('water'))                                        set(l.id, 'fill-color', COZY.water);
        else if (id.includes('building'))                                { set(l.id, 'fill-color', COZY.building); set(l.id, 'fill-outline-color', COZY.buildingLine); }
        else if (id.includes('wood') || id.includes('park') || id.includes('forest') || id.includes('reserve')) { set(l.id, 'fill-color', COZY.wood); set(l.id, 'fill-opacity', 0.9); }
        else if (id.includes('grass') || id.includes('farm') || id.includes('meadow')) { set(l.id, 'fill-color', COZY.grass); set(l.id, 'fill-opacity', 0.9); }
        else if (id.includes('sand') || id.includes('beach'))            set(l.id, 'fill-color', COZY.sand);
        else if (id.includes('landuse') || id.includes('landcover'))     { set(l.id, 'fill-color', COZY.grass); set(l.id, 'fill-opacity', 0.55); }
      } else if (l.type === 'line') {
        if (id.includes('waterway'))                                     set(l.id, 'line-color', COZY.water);
        else if (id.includes('road') || id.includes('bridge') || id.includes('tunnel')) {
          const major = /motorway|trunk|primary/.test(id), casing = id.includes('casing');
          set(l.id, 'line-color', casing ? (major ? COZY.roadMajorEdge : COZY.roadEdge) : (major ? COZY.roadMajor : COZY.road));
        }
      } else if (l.type === 'symbol') {
        set(l.id, 'text-color', COZY.text);
        set(l.id, 'text-halo-color', COZY.halo);
        set(l.id, 'text-halo-width', 1.5);
      }
    }
  }
  setTimeout(() => $('map').classList.add('styled'), 6000);   // safety: never leave the map hidden
  let tilesToasted = false;
  map.on('error', e => {
    if (tilesToasted) return;
    tilesToasted = true;
    toast('Map tiles could not load. Check the internet connection.');
    console.warn('MapLibre error:', e && e.error);
  });

  map.on('load', () => {
    cozify();
    $('map').classList.add('styled');   // fade in once recoloured, so the grey base never flashes
    // Dashed rings that show the 5 km play area around each anchor
    map.addSource('area', { type: 'geojson', data: { type: 'FeatureCollection', features: [circle(BEACH, AREA_RADIUS_M), circle(BULATAN, AREA_RADIUS_M)] } });
    map.addLayer({
      id: 'area-ring', type: 'line', source: 'area',
      paint: { 'line-color': '#d9822f', 'line-opacity': 0.6, 'line-width': 2, 'line-dasharray': [3, 3] },
    });
    follow();
  });
  // Zooming (wheel, pinch, buttons) must never slide the map: keep the character's spot under its feet
  map.on('zoom', () => { updateZoomUi(); if (!map.isEasing()) follow(); });

  // ---------- Markers ----------
  const pinSvg = type => {
    const glyph = type === 'health'
      ? '<rect x="15.2" y="8" width="3.6" height="12" rx="1"/><rect x="11" y="12.2" width="12" height="3.6" rx="1"/>'
      : '<path d="M17 8.5l6.5 5.8h-2.3v5.2h-8.4v-5.2h-2.3z"/>';
    return `<svg viewBox="0 0 34 42" aria-hidden="true"><path class="drop" d="M17 41C17 41 3 26.5 3 16a14 14 0 0 1 28 0c0 10.5-14 25-14 25z"/><circle cx="17" cy="16" r="9.5" fill="#fff7ea"/><g class="glyph">${glyph}</g></svg>`;
  };

  for (const p of PLACES) {
    const el = document.createElement('div');
    if (p.type === 'creature') {
      el.className = 'cpin';
      el.textContent = '?';
      p.marker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(p.ll).addTo(map);
    } else {
      el.className = 'pin ' + p.type;
      el.innerHTML = pinSvg(p.type) + `<span class="tag-label">${p.name}</span>`;
      p.marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(p.ll).addTo(map);
    }
    p.el = el;
    el.addEventListener('click', e => { e.stopPropagation(); openSheet(p); });
  }

  function refreshMarkers() {
    for (const p of PLACES) {
      p.el.style.display = visible(p) ? '' : 'none';
      p.el.classList.toggle('done', !!p.done);
      p.el.classList.toggle('active', open === p);
      if (p.type === 'creature') p.el.textContent = p.done ? '★' : '?';
    }
  }

  // ---------- Player canvas (sprite + discovery ring, drawn over the map) ----------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = app.clientWidth; ch = app.clientHeight;
    pcanvas.width = Math.round(cw * dpr); pcanvas.height = Math.round(ch * dpr);
    map.resize();
    applyPadding();
    follow();
  }

  function drawPlayer(t) {
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pctx.clearRect(0, 0, cw, ch);
    const cx = cw / 2, cy = ch * CAM_Y;
    // discovery radius: NEAR_M metres, converted to pixels at the current zoom
    const mpp = 156543.03392 * Math.cos(pos[1] * Math.PI / 180) / Math.pow(2, map.getZoom());
    const r = NEAR_M / mpp;
    pctx.beginPath(); pctx.arc(cx, cy, r, 0, Math.PI * 2);
    pctx.fillStyle = 'rgba(79,143,196,0.07)'; pctx.fill();
    pctx.setLineDash([6, 8]); pctx.lineDashOffset = -t / 60;
    pctx.strokeStyle = 'rgba(79,143,196,0.5)'; pctx.lineWidth = 1.5; pctx.stroke();
    pctx.setLineDash([]);
    // sprite last, feet on the centre point
    player.draw(pctx, cx, cy, PLAYER_SCALE);
  }

  // ---------- UI ----------
  const fmt = n => Math.round(n).toLocaleString('en-US');

  function updateQuest() {
    ui.steps.textContent = fmt(steps);
    ui.km.textContent = Lalaangan.getActivity().today.distanceKm.toFixed(2);
    ui.found.textContent = PLACES.filter(p => p.done).length;
    if (!questDone && steps >= STEP_GOAL && healthDone >= HEALTH_GOAL) {
      questDone = true;
      toast('Daily walk complete · +100 XP');
    }
  }

  /* Level follows lifetime steps (js/activity.js), same as Home and Profile */
  let shownLevel = Lalaangan.getLevel().level;
  function setLevelRing() {
    const L = Lalaangan.getLevel();
    const pct = Math.round(L.stepsIntoLevel / L.stepsPerLevel * 100);
    ui.level.style.background =
      `radial-gradient(circle at center, var(--panel-solid) 58%, transparent 60%), conic-gradient(var(--lantern) 0 ${pct}%, rgba(74,52,38,0.12) ${pct}% 100%)`;
    ui.level.querySelector('b').textContent = L.level;
    ui.level.setAttribute('aria-label', `Level ${L.level}, ${L.stepsIntoLevel} of ${L.stepsPerLevel} steps`);
    if (L.level > shownLevel) toast(`Level up! You're now level ${L.level}`);
    shownLevel = L.level;
  }
  Lalaangan.onActivity(setLevelRing);

  function openSheet(p) {
    open = p;
    ui.sheet.hidden = false;
    ui.sTag.textContent = TAGS[p.type];
    ui.sTag.className = 'tag ' + p.type;
    ui.sTitle.textContent = p.type === 'creature' && !p.done ? 'Unknown creature' : p.name;
    ui.sText.textContent = p.type === 'creature' && !p.done ? p.hint : p.text + (isReward(p) ? ' A special reward waits here: the turtle!' : '');
    refreshSheet(); refreshMarkers();
  }
  function closeSheet() {
    open = null;
    ui.sheet.hidden = true;
    refreshMarkers();
  }
  function refreshSheet() {
    if (!open) return;
    const d = distTo(open), near = d <= NEAR_M;
    ui.sDist.textContent = near ? 'You are here' : d >= 1000 ? `≈ ${(d / 1000).toFixed(1)} km away` : `≈ ${Math.max(10, Math.round(d / 10) * 10)} m away`;
    const btn = ui.sBtn;
    btn.classList.remove('done');
    if (open.done) {
      btn.disabled = true; btn.classList.add('done');
      btn.textContent = open.type === 'creature' ? 'In collection' : 'Checked in';
    } else if (!near) {
      btn.disabled = true; btn.textContent = 'Walk closer';
    } else {
      btn.disabled = false;
      btn.textContent = isReward(open) ? 'Claim Creature' : open.type === 'creature' ? 'Discover' : open.type === 'health' ? 'Check in · +20 XP' : 'Check in · +15 XP';
    }
  }

  function act() {
    const p = open;
    if (!p || p.done || distTo(p) > NEAR_M) return;
    p.done = true;
    if (p.type === 'creature') {
      ui.sTitle.textContent = p.name; ui.sText.textContent = p.text;
      toast(`${p.name} joined your collection · +40 XP`);
    } else if (p.type === 'health') {
      healthDone++;
      toast(`Checked in at ${p.name} · +20 XP`);
    } else if (p.id === 'bulatan' && !turtleUnlocked()) {
      try { localStorage.setItem(TURTLE_KEY, new Date().toISOString().slice(0, 10)); } catch (e) {}
      ui.sTitle.textContent = 'You found Vaig the turtle!';
      ui.sText.textContent = 'Welcome to Bulatan Kuala Penyu. The buff old turtle is yours now. Open the Collection and tap Set as Companion to walk with him.';
      toast('Vaig the turtle joined your collection!');
    } else {
      toast(`Checked in at ${p.name} · +15 XP`);
    }
    refreshSheet(); refreshMarkers(); updateQuest();
  }

  function autoOpen() {
    // Pop the popup once when the player walks into range of a visible place.
    // Not while walking: it opens as soon as the player stops.
    if (walking) return;
    for (const p of PLACES) {
      const near = distTo(p) <= NEAR_M;
      if (!near) { autoShown.delete(p.id); continue; }
      if (visible(p) && !p.done && !autoShown.has(p.id) && open !== p) {
        autoShown.add(p.id);
        openSheet(p);
        break;
      }
    }
  }

  function toast(msg) {
    ui.toast.textContent = msg;
    ui.toast.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { ui.toast.hidden = true; }, 2600);
  }

  // ---------- Loop ----------
  function readInput() {
    let dx = joy.x, dy = joy.y;
    if (keys.has('left')) dx -= 1;
    if (keys.has('right')) dx += 1;
    if (keys.has('up')) dy -= 1;
    if (keys.has('down')) dy += 1;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    return { dx, dy, m: Math.min(m, 1) };
  }

  let last = performance.now(), lastUi = 0, pendingSteps = 0;
  let walking = false;   // true while the character is moving: the popup stays closed
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const { dx, dy, m } = readInput();
    const moving = m > 0.15;
    walking = moving;
    if (moving && open) closeSheet();   // the character moves: the popup minimizes
    moveX = moveY = 0;
    if (moving) {
      // screen-down = south, so dy > 0 lowers the latitude
      // metres per screen pixel at this zoom, so zooming in or out never changes how fast the character looks
      const mpp = 156543.03392 * Math.cos(pos[1] * Math.PI / 180) / Math.pow(2, map.getZoom());
      const step = DEMO_SPEED_PX * mpp * dt;
      const tryMove = (ex, ny) => {
        const np = offset(pos, ex, ny);
        if (!inArea(np)) return false;
        const walked = Math.hypot(ex, ny) / STEP_M;
        steps += walked;
        pendingSteps += walked;       // handed to Home and Profile a few times a second
        pos = np;
        return true;
      };
      let ok = tryMove(dx * step, -dy * step);
      if (!ok) ok = tryMove(dx * step, 0) || tryMove(0, -dy * step);
      if (ok) { moveX = dx; moveY = dy; }   // blocked (edge of the play area) = stand still
      follow();
    }
    player.update(dt, moveX, moveY);
    drawPlayer(t);

    // text, level ring and popup only change a few times a second, not every frame
    if (t - lastUi > 250) {
      if (pendingSteps > 0) { Lalaangan.addSteps(pendingSteps); pendingSteps = 0; }
      updateQuest(); autoOpen(); refreshSheet(); savePos(); lastUi = t;
    }
    requestAnimationFrame(frame);
  }

  // ---------- Joystick + keyboard ----------
  let jid = null;
  function moveJoy(e) {
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 16, d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joy.x = dx / max; joy.y = dy / max;
  }
  function endJoy(e) {
    if (e.pointerId !== jid) return;
    jid = null; joy.x = joy.y = 0;
    knob.style.transform = 'translate(-50%, -50%)';
    stick.classList.remove('active');
  }
  stick.addEventListener('pointerdown', e => {
    jid = e.pointerId; stick.setPointerCapture(jid);
    stick.classList.add('active'); moveJoy(e); e.preventDefault();
  });
  stick.addEventListener('pointermove', e => { if (e.pointerId === jid) moveJoy(e); });
  stick.addEventListener('pointerup', endJoy);
  stick.addEventListener('pointercancel', endJoy);

  const keyMap = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
  window.addEventListener('keydown', e => {
    if (keyMap[e.key]) { keys.add(keyMap[e.key]); e.preventDefault(); }
    if (e.key === 'Enter' && open && !ui.sBtn.disabled) { act(); e.preventDefault(); }
    if (e.key === 'Escape' && open) closeSheet();
    if (e.key === '+' || e.key === '=') map.easeTo({ center: pos, zoom: Math.min(ZOOM_MAX, map.getZoom() + 1), duration: 200 });
    if (e.key === '-' || e.key === '_') map.easeTo({ center: pos, zoom: Math.max(ZOOM_MIN, map.getZoom() - 1), duration: 200 });
  });
  window.addEventListener('keyup', e => { if (keyMap[e.key]) keys.delete(keyMap[e.key]); });
  window.addEventListener('blur', () => keys.clear());

  // ---------- Filters, popup ----------
  document.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    if (open && !visible(open)) closeSheet();
    refreshMarkers();
  }));
  ui.sBtn.addEventListener('click', act);
  ui.sClose.addEventListener('click', closeSheet);
  ui.mode.addEventListener('click', () => toast('Real GPS turns on in the live web version. At the booth, walk with the joystick.'));

  // ---------- Zoom buttons ----------
  const zIn = $('zoomIn'), zOut = $('zoomOut'), zLevel = $('zoomLevel');
  function updateZoomUi() {
    const z = map.getZoom();
    zIn.disabled = z >= ZOOM_MAX - 0.05;
    zOut.disabled = z <= ZOOM_MIN + 0.05;
    zLevel.style.height = ((z - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN) * 100) + '%';
  }
  zIn.addEventListener('click', () => map.easeTo({ center: pos, zoom: Math.min(ZOOM_MAX, map.getZoom() + 1), duration: 250 }));
  zOut.addEventListener('click', () => map.easeTo({ center: pos, zoom: Math.max(ZOOM_MIN, map.getZoom() - 1), duration: 250 }));
  updateZoomUi();

  window.addEventListener('resize', resize);
  resize();
  setLevelRing();
  updateQuest();
  refreshMarkers();
  requestAnimationFrame(frame);
})();
