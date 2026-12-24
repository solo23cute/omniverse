'use strict';
/* =========================================================
   OMNIVERSE UI: input, audio, HUD, menu, editor, boot
   ========================================================= */

var save = null, S = null, paused = true, screen = 'title';
var input = { up: false, down: false, left: false, right: false, fire: false, brake: false, sprint: false };
var joy = { x: 0, y: 0, id: -1, ox: 0, oy: 0, active: false };
var touchOn = false, menuOpen = false, menuTab = 'story', resetArmed = false, newArmed = false;
var ed = null, edMsg = '', edJsonBox = '';
var SAVE_KEY = 'omniverse_save_v1';
var cv, ctx, el = {}, viewW = 800, viewH = 450, lastT = 0, hudCache = {}, starCache = -1;
var AC = null, noiseBuf = null;
var MAX_CANVAS_PX = 4200000;

/* ---------------- compatibility shims for older Android browsers ---------------- */
if (!window.requestAnimationFrame) {
  var _raf = window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || null;
  window.requestAnimationFrame = _raf
    ? function (cb) { return _raf.call(window, cb); }
    : function (cb) { return setTimeout(function () { cb(new Date().getTime()); }, 16); };
}
(function () {
  // very old browsers ignore the second argument of classList.toggle(name, force)
  try {
    var d = document.createElement('div');
    d.classList.add('a'); d.classList.add('b');
    d.classList.toggle('a', false);
    if (d.classList.contains('a')) {
      var proto = window.DOMTokenList && window.DOMTokenList.prototype;
      if (proto) {
        var orig = proto.toggle;
        proto.toggle = function (c, force) {
          if (force === undefined) return orig.call(this, c);
          if (force) { this.add(c); return true; }
          this.remove(c); return false;
        };
      }
    }
  } catch (e) { /* ignore */ }
})();

var TABS = [['story', 'Story'], ['jobs', 'Jobs'], ['empire', 'Empire'], ['garage', 'Garage'], ['gear', 'Gear'], ['creator', 'Creator'], ['pets', 'Pets'], ['map', 'Maps'], ['editor', 'Editor'], ['codex', 'Codex'], ['settings', 'Settings']];
/* San Aurelio manifest features that this game implements (Built) or partly implements */
var FEATURE_STATUS = {
  F001: 'Partly', F006: 'Partly', F008: 'Partly', F012: 'Partly', F026: 'Built', F038: 'Partly', F043: 'Partly', F046: 'Built',
  F048: 'Partly', F050: 'Partly', F055: 'Partly', F056: 'Partly', F059: 'Built', F060: 'Partly', F064: 'Built', F070: 'Partly'
};
var JOB_MENU = [
  ['dispatch', 'DP', 'Dispatch: Clean Sweep', 'Clear a crew of 4 and grab their package.', JOB_CFG.dispatchBase],
  ['survival', 'SV', 'Survival: Hold the Line', 'Survive 60 seconds of incoming waves.', JOB_CFG.survivalBase],
  ['trial', 'TT', 'Time Trial: City Circuit', 'Hit 5 checkpoints in a vehicle before time runs out.', JOB_CFG.trialBase],
  ['deathmatch', 'DM', 'Deathmatch: Crew War', 'Defeat 8 armed rivals in a firefight.', JOB_CFG.deathBase],
  ['bank', 'BK', 'Heist: Bank Job', 'Crack the vault, shake the cops, reach the drop. High pay.', JOB_CFG.bankBase],
  ['truck', 'TR', 'Heist: Armored Truck', 'Steal the armored truck and deliver it through a 2-star chase.', JOB_CFG.truckBase],
  ['docks', 'DK', 'Heist: Docks Score', 'Docks crew, cargo, exit. The biggest job on the board.', JOB_CFG.docksBase]
];
var ED_TYPES = 'bpkwx';

/* ---------------- small helpers ---------------- */
function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmtMoney(n) {
  n = Math.floor(n);
  var s = String(n), out = '', c = 0;
  for (var i = s.length - 1; i >= 0; i--) { out = s.charAt(i) + out; c++; if (c % 3 === 0 && i > 0) out = ',' + out; }
  return '$' + out;
}
function setTxt(node, s) { if (node && hudCache[node.id] !== s) { hudCache[node.id] = s; node.textContent = s; } }

/* ---------------- save / load ---------------- */
function loadSave() {
  var raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
  if (!raw) return null;
  try {
    var o = JSON.parse(raw);
    if (!o || !o.started) return null;
    var d = newProfile(), k;
    for (k in d) if (o[k] === undefined) o[k] = d[k];
    for (k in d.settings) if (!o.settings || o.settings[k] === undefined) { o.settings = o.settings || {}; o.settings[k] = d.settings[k]; }
    for (k in d.weapons) if (!o.weapons || o.weapons[k] === undefined) { o.weapons = o.weapons || {}; o.weapons[k] = d.weapons[k]; }
    if (!o.outfit) o.outfit = d.outfit;
    o.character = normalizeCharacter(o.character);
    if (!o.pets || !o.pets.owned) o.pets = { owned: [], active: null };
    if (!o.era) o.era = 'present'; if (!o.rebirths) o.rebirths = 0;
    if (!o.abilities || !o.abilities.unlocked) o.abilities = { unlocked: [], active: null };
    if (!o.bond) o.bond = { creature: null, level: 0 };
    if (!o.rebirthBonus) o.rebirthBonus = { armor: 0, money: 0, luck: 0 };
    if (!o.weapons.custom) o.weapons.custom = {};
    if (!o.stats) o.stats = d.stats;
    if (!o.customMaps) o.customMaps = [];
    if (!o.garage) o.garage = {};
    if (!o.biz) o.biz = [];
    if (typeof o.story !== 'number' || o.story < 0) o.story = 0;
    if (typeof o.money !== 'number') o.money = 500;
    if (!getMapDef(o.map)) o.map = 'solara';
    return o;
  } catch (e) { return null; }
}
function saveGame() {
  if (!save || !save.started) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage full or blocked */ }
}
function freshProfile() {
  var old = loadSave(), d = newProfile();
  if (old) { d.customMaps = old.customMaps || []; if (old.settings) d.settings = old.settings; }
  return d;
}

/* ---------------- audio ---------------- */
function ensureAudio() {
  if (AC) { if (AC.state === 'suspended') { try { AC.resume(); } catch (e) { /* ignore */ } } return; }
  try {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    AC = new Ctor();
    noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.5), AC.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function tone(f1, f2, dur, type, vol, delay) {
  if (!AC || !save || !save.settings.sound) return;
  try {
    var t0 = AC.currentTime + (delay || 0);
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f1, t0);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    g.gain.setValueAtTime(vol || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AC.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) { /* ignore */ }
}
function noiseHit(dur, vol, freq) {
  if (!AC || !save || !save.settings.sound || !noiseBuf) return;
  try {
    var t0 = AC.currentTime;
    var s = AC.createBufferSource(); s.buffer = noiseBuf;
    var g = AC.createGain(); g.gain.setValueAtTime(vol || 0.08, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq || 1200, t0);
    s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t0); s.stop(t0 + dur + 0.02);
  } catch (e) { /* ignore */ }
}
function sfx(name) {
  if (!AC || !save || !save.settings.sound) return;
  switch (name) {
    case 'shot': noiseHit(0.07, 0.09, 2200); tone(340, 90, 0.08, 'square', 0.045); break;
    case 'shotgun': noiseHit(0.16, 0.16, 1200); tone(150, 45, 0.16, 'sawtooth', 0.08); break;
    case 'hit': tone(220, 110, 0.06, 'square', 0.05); break;
    case 'boom': noiseHit(0.45, 0.2, 500); tone(95, 28, 0.45, 'sawtooth', 0.13); break;
    case 'cash': tone(880, 880, 0.07, 'sine', 0.07); tone(1320, 1320, 0.1, 'sine', 0.07, 0.07); break;
    case 'pickup': tone(660, 660, 0.06, 'sine', 0.06); tone(990, 990, 0.08, 'sine', 0.06, 0.06); break;
    case 'win': tone(523, 523, 0.1, 'triangle', 0.08); tone(659, 659, 0.1, 'triangle', 0.08, 0.1); tone(784, 784, 0.16, 'triangle', 0.09, 0.2); tone(1046, 1046, 0.25, 'triangle', 0.09, 0.36); break;
    case 'fail': tone(392, 196, 0.22, 'sawtooth', 0.07); tone(262, 131, 0.32, 'sawtooth', 0.07, 0.2); break;
    case 'siren': tone(760, 760, 0.16, 'triangle', 0.022); tone(540, 540, 0.16, 'triangle', 0.022, 0.17); break;
    case 'click': tone(540, 540, 0.03, 'square', 0.04); break;
  }
}

/* ---------------- toasts ---------------- */
function toast(text, cls) {
  var box = el.toasts;
  if (!box || !text) return;
  var d = document.createElement('div');
  d.className = 'toast ' + (cls || '');
  d.textContent = text;
  box.appendChild(d);
  while (box.children.length > 3) box.removeChild(box.firstChild);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, cls === 'gold' ? 4200 : 2800);
}

/* ---------------- input ---------------- */
var keyMap = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right'
};
function isTyping(e) {
  var t = e.target;
  return !!(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'));
}
function clearInputs() {
  input.up = input.down = input.left = input.right = input.fire = input.brake = input.sprint = false;
  resetJoy();
}
function resetJoy() {
  joy.x = 0; joy.y = 0; joy.id = -1; joy.active = false;
  if (el.joyBase) { el.joyBase.classList.remove('active'); }
  if (el.joyKnob) { el.joyKnob.style.transform = 'translate(0px,0px)'; }
}

function addBtn(node, onDown, onUp) {
  if (!node) return;
  if (window.PointerEvent) {
    node.addEventListener('pointerdown', function (e) { e.preventDefault(); onDown(e); });
    node.addEventListener('pointerup', function (e) { if (onUp) onUp(e); });
    node.addEventListener('pointercancel', function (e) { if (onUp) onUp(e); });
    node.addEventListener('pointerleave', function (e) { if (onUp) onUp(e); });
  } else {
    node.addEventListener('touchstart', function (e) { e.preventDefault(); onDown(e); }, { passive: false });
    node.addEventListener('touchend', function (e) { e.preventDefault(); if (onUp) onUp(e); }, { passive: false });
    node.addEventListener('touchcancel', function () { if (onUp) onUp(); });
    node.addEventListener('mousedown', function (e) { e.preventDefault(); onDown(e); });
    node.addEventListener('mouseup', function () { if (onUp) onUp(); });
    node.addEventListener('mouseleave', function () { if (onUp) onUp(); });
  }
  node.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}

function joyStart(pid, cx, cy) {
  ensureAudio();
  if (joy.id !== -1) return;
  var r = el.joyZone.getBoundingClientRect();
  joy.id = pid; joy.active = true;
  joy.ox = cx; joy.oy = cy;
  el.joyBase.style.left = (cx - r.left) + 'px';
  el.joyBase.style.top = (cy - r.top) + 'px';
  el.joyKnob.style.transform = 'translate(0px,0px)';
  el.joyBase.classList.add('active');
}
function joyMove(pid, cx, cy) {
  if (!joy.active || pid !== joy.id) return;
  var R = 48, dx = cx - joy.ox, dy = cy - joy.oy, d = Math.sqrt(dx * dx + dy * dy);
  if (d > R) { dx = dx / d * R; dy = dy / d * R; d = R; }
  el.joyKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
  var m = d / R;
  if (m < 0.16) { joy.x = 0; joy.y = 0; } else { joy.x = dx / R; joy.y = dy / R; }
}
function joyEnd(pid) {
  if (pid !== joy.id) return;
  resetJoy();
}

function bindInput() {
  // keyboard
  document.addEventListener('keydown', function (e) {
    if (isTyping(e)) return;
    var c = e.code || e.key;
    ensureAudio();
    if (keyMap[c]) { if (screen === 'play' && !menuOpen) input[keyMap[c]] = true; e.preventDefault(); return; }
    if (c === 'ShiftLeft' || c === 'ShiftRight') { input.sprint = true; e.preventDefault(); return; }
    if (c === 'Space') { input.brake = true; input.sprint = true; e.preventDefault(); return; }
    if (c === 'KeyF' || c === 'KeyJ') { if (screen === 'play' && !menuOpen) input.fire = true; e.preventDefault(); return; }
    if (c === 'KeyE' || c === 'Enter') { if (screen === 'play' && !menuOpen && !e.repeat) doInteract(); e.preventDefault(); return; }
    if (c === 'Escape' || c === 'KeyP') {
      if (screen === 'play' && !e.repeat) { if (menuOpen) closeMenu(); else openMenu(); }
      e.preventDefault(); return;
    }
    if (c === 'Tab') { if (screen === 'play' && !menuOpen) showWeaponWheel(true); e.preventDefault(); return; }
    if (screen === 'play' && !menuOpen && !e.repeat) {
      if (/^Digit[1-9]$/.test(c)) { switchWeaponCat(WEAPON_CATS[parseInt(c.charAt(5), 10) - 1].id); e.preventDefault(); return; }
      if (c === 'KeyQ') { cycleWeapon(1); e.preventDefault(); return; }
      if (c === 'KeyR') { cycleWeapon(-1); e.preventDefault(); return; }
      if (c === 'KeyT') { useStreak(); e.preventDefault(); return; }
      if (c === 'KeyH') { toggleHover(); e.preventDefault(); return; }
      if (c === 'KeyV') { useAbility(); e.preventDefault(); return; }
      if (c === 'KeyC') { cycleAbility(); e.preventDefault(); return; }
      if (c === 'KeyX') { transformBeing(); e.preventDefault(); return; }
    }
  });
  document.addEventListener('keyup', function (e) {
    var c = e.code || e.key;
    if (keyMap[c]) { input[keyMap[c]] = false; return; }
    if (c === 'ShiftLeft' || c === 'ShiftRight') input.sprint = false;
    if (c === 'Space') { input.brake = false; input.sprint = false; }
    if (c === 'KeyF' || c === 'KeyJ') input.fire = false;
    if (c === 'Tab') showWeaponWheel(false);
  });
  document.addEventListener('wheel', function (e) {
    if (screen === 'play' && !menuOpen) { cycleWeapon(e.deltaY > 0 ? 1 : -1); e.preventDefault(); }
  }, { passive: false });
  window.addEventListener('blur', clearInputs);

  // mouse fire on the game canvas (desktop)
  cv.addEventListener('mousedown', function (e) {
    ensureAudio();
    if (screen === 'play' && !menuOpen) { input.fire = true; e.preventDefault(); }
  });
  window.addEventListener('mouseup', function () { input.fire = false; });
  cv.addEventListener('touchstart', function (e) { ensureAudio(); e.preventDefault(); }, { passive: false });

  // pause button
  addBtn(el.btnPause, function () { openMenu(); }, null);

  // touch buttons
  addBtn(el.btnFire, function () { input.fire = true; }, function () { input.fire = false; });
  addBtn(el.btnUse, function () { if (screen === 'play' && !menuOpen) doInteract(); }, null);
  addBtn(el.btnSprint, function () { input.sprint = true; }, function () { input.sprint = false; });
  addBtn(el.btnBrake, function () { input.brake = true; }, function () { input.brake = false; });
  if (el.btnWheel) addBtn(el.btnWheel, function () { showWeaponWheel(!wheelOpen); }, null);
  if (el.btnStreak) addBtn(el.btnStreak, function () { if (screen === 'play' && !menuOpen) useStreak(); }, null);
  if (el.btnHover) addBtn(el.btnHover, function () { if (screen === 'play' && !menuOpen) toggleHover(); }, null);

  // joystick
  if (window.PointerEvent) {
    el.joyZone.addEventListener('pointerdown', function (e) { joyStart(e.pointerId, e.clientX, e.clientY); e.preventDefault(); });
    window.addEventListener('pointermove', function (e) { joyMove(e.pointerId, e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointerup', function (e) { joyEnd(e.pointerId); });
    window.addEventListener('pointercancel', function (e) { joyEnd(e.pointerId); });
  } else {
    el.joyZone.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0]; joyStart(t.identifier, t.clientX, t.clientY); e.preventDefault();
    }, { passive: false });
    el.joyZone.addEventListener('touchmove', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; joyMove(t.identifier, t.clientX, t.clientY); }
      e.preventDefault();
    }, { passive: false });
    el.joyZone.addEventListener('touchend', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) joyEnd(e.changedTouches[i].identifier);
    });
    el.joyZone.addEventListener('touchcancel', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) joyEnd(e.changedTouches[i].identifier);
    });
  }

  // menu events
  el.menuResume.addEventListener('click', closeMenu);
  el.menuTabs.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== el.menuTabs && !(t.getAttribute && t.getAttribute('data-tab'))) t = t.parentNode;
    if (!t || t === el.menuTabs) return;
    menuTab = t.getAttribute('data-tab'); resetArmed = false; edMsg = '';
    renderTabs(); renderMenu(menuTab); sfx('click');
  });
  el.menuBody.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== el.menuBody && !(t.getAttribute && t.getAttribute('data-act'))) t = t.parentNode;
    if (!t || t === el.menuBody) return;
    handleMenuAction(t.getAttribute('data-act'), t);
  });
}

/* ---------------- game start ---------------- */
function applyTouchSetting() {
  var m = (save && save.settings.touch) || 'auto';
  touchOn = m === 'on' || (m === 'auto' && (('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0));
  document.body.classList.toggle('touch-on', touchOn);
  refreshTouchVisibility();
}
function refreshTouchVisibility() {
  el.touch.classList.toggle('hidden', !(touchOn && screen === 'play'));
}
function startGame(profile) {
  save = profile;
  if (!save.settings) save.settings = newProfile().settings;
  if (save.weapons.weapon !== 'fists' && save.weapons.owned.indexOf(save.weapons.weapon) < 0) save.weapons.weapon = 'pistol';
  screen = 'play'; paused = false; menuOpen = false; resetArmed = false;
  el.title.classList.add('hidden');
  el.menu.classList.add('hidden');
  el.hud.classList.remove('hidden');
  syncCharacter();
  loadMap(save.map);
  S.player.weapon = save.weapons.weapon; syncCharacter();
  applyTouchSetting();
  applyQualityToCanvas();
  document.body.classList.remove('in-car');
  lastT = 0;
  toast('Welcome to ' + S.world.name + '. Follow the cyan contact marker.', 'good');
  saveGame();
}
function resize() {
  var dw = document.documentElement;
  var w = window.innerWidth || (dw && dw.clientWidth) || 800;
  var h = window.innerHeight || (dw && dw.clientHeight) || 450;
  viewW = Math.max(200, w); viewH = Math.max(200, h);
}
function applyQualityToCanvas() {
  resize();
  var q = (save && save.settings && save.settings.quality) || 0.8;
  // draw sharper on high-density screens (modern phones and tablets), but cap the pixel count so old GPUs keep up
  var dpr = window.devicePixelRatio || 1;
  if (dpr > 2) dpr = 2;
  if (dpr < 1) dpr = 1;
  var scale = q * dpr;
  if (scale < 0.5) scale = 0.5;
  var maxPx = MAX_CANVAS_PX;
  if (q <= 0.6) maxPx = 700000;
  else if (q < 1) maxPx = 2400000;
  var px = viewW * viewH * scale * scale;
  if (px > maxPx) scale = Math.sqrt(maxPx / (viewW * viewH));
  cv.width = Math.max(320, Math.round(viewW * scale));
  cv.height = Math.max(200, Math.round(viewH * scale));
}
function qName(q) { return q <= 0.6 ? 'LOW' : (q <= 0.9 ? 'MED' : 'HIGH'); }
function checkOldBrowser() {
  var ok = false;
  try {
    var t = document.createElement('div');
    t.style.display = 'flex';
    ok = t.style.display === 'flex';
    if (!ok) { t.style.display = '-webkit-flex'; ok = t.style.display === '-webkit-flex'; }
  } catch (e) { ok = false; }
  if (!ok && el.oldNote) el.oldNote.classList.remove('hidden');
  return ok;
}

/* ---------------- HUD ---------------- */
function updateHUD() {
  var P = S.player, i, html, fl = Math.floor(S.wanted + 0.0001);
  el.hpFill.style.width = clamp(P.hp / P.maxhp * 100, 0, 100).toFixed(0) + '%';
  el.arFill.style.width = clamp(P.armor, 0, 100).toFixed(0) + '%';
  setTxt(el.money, fmtMoney(save.money));
  if (fl !== starCache) {
    starCache = fl; html = '';
    for (i = 0; i < WANTED_MAX; i++) html += '<span class="st' + (i < fl ? ' on' : '') + '">&#9733;</span>';
    el.stars.innerHTML = html;
  }
  var wd = weaponDef(P.weapon);
  var _sr = streakReady();
  setTxt(el.weaponTxt, wd.name + (weaponTint(P.weapon).id !== 'stock' ? ' (' + weaponTint(P.weapon).name + ')' : '') +
    (wd.melee ? '' : '  ·  ' + (save.weapons.ammo[P.weapon] || 0) + ' rounds') +
    '  ·  Streak ' + (S.streak || 0) + (_sr ? ' — T: ' + _sr.name : '') +
    (P.veh && P.veh.def.hover ? '  ·  ' + ((P.veh.alt || 0) > 12 ? 'FLYING alt ' + Math.round(P.veh.alt) : 'Hover car: H / HOVER to fly') : '') +
    (S.pet ? '  ·  Pet: ' + S.pet.pet.name : ''));
  setTxt(el.clock, S.clock);
  setTxt(el.district, S.world.name + ((typeof districtGangName === 'function') ? ' - ' + districtGangName(S.mapId) : ''));
  setTxt(el.weather, WEATHER_LABEL[S.weather] || '');
  if (S.mission) {
    el.objective.classList.remove('hidden');
    setTxt(el.objName, S.mission.def.name);
    setTxt(el.objText, S.mission.label || S.mission.def.steps[S.mission.i].label || '');
    setTxt(el.objTimer, S.mission.timer || '');
  } else {
    el.objective.classList.add('hidden');
  }
  var it = (!menuOpen) ? findInteraction() : null;
  if (it) {
    el.prompt.classList.remove('hidden');
    setTxt(el.prompt, (touchOn ? 'USE: ' : 'E: ') + it.label);
  } else {
    el.prompt.classList.add('hidden');
  }
  document.body.classList.toggle('in-car', !!P.veh);
  drawMinimap(el.miniCtx, S, el.mini.width);
}

/* ---------------- menu ---------------- */
function openMenu(tab) {
  if (screen !== 'play') return;
  menuOpen = true; paused = true;
  input.fire = false; input.sprint = false; input.brake = false;
  resetJoy();
  resetArmed = false; edMsg = '';
  if (tab) menuTab = tab;
  el.menu.classList.remove('hidden');
  renderTabs(); renderMenu(menuTab);
  sfx('click');
}
function closeMenu() {
  if (!menuOpen) return;
  saveGame();
  menuOpen = false; paused = false; ed = null;
  el.menu.classList.add('hidden');
  el.menuBody.innerHTML = '';
  lastT = 0;
}
function renderTabs() {
  var h = '', i;
  for (i = 0; i < TABS.length; i++) {
    h += '<button class="tab' + (TABS[i][0] === menuTab ? ' on' : '') + '" data-tab="' + TABS[i][0] + '">' + TABS[i][1] + '</button>';
  }
  el.menuTabs.innerHTML = h;
  // keep the active tab visible in the horizontal tab strip on narrow screens
  var on = el.menuTabs.querySelector ? el.menuTabs.querySelector('.tab.on') : null;
  if (on && on.offsetLeft !== undefined) el.menuTabs.scrollLeft = Math.max(0, on.offsetLeft - el.menuTabs.clientWidth / 2 + on.offsetWidth / 2);
}
function activeMissionHtml() {
  if (!S.mission) return '';
  var m = S.mission, s = m.def.steps[m.i];
  return '<div class="m-card active"><div class="m-ic">!</div><div class="m-main"><div class="m-title">' + esc(m.def.name) +
    '</div><div class="m-sub">Step ' + (m.i + 1) + '/' + m.def.steps.length + ': ' + esc(s.label || '') + (m.def.job ? ' · Job' : ' · Story') +
    '</div></div><div class="m-acts"><button class="btn small danger" data-act="abandon">Abandon</button></div></div>';
}
function statsHtml() {
  var st = save.stats;
  return '<span>Missions: <b>' + st.missions + '</b></span><span>Jobs: <b>' + st.jobs + '</b></span><span>Kills: <b>' + st.kills +
    '</b></span><span>Cop kills: <b>' + st.copKills + '</b></span><span>Earned: <b>' + fmtMoney(st.earned) + '</b></span><span>Distance: <b>' +
    (st.dist / 1000).toFixed(1) + ' km</b></span><span>Deaths: <b>' + st.deaths + '</b></span>';
}
function garageOf(mapId) {
  if (!save.garage[mapId]) save.garage[mapId] = [];
  return save.garage[mapId];
}

function sagaCard(m, salt) {
  var md = getMapDef(m.map), act = salt ? ('<span class="m-pill blue">' + esc(SALT_ACTS[Math.floor(m.idx / 3)]) + '</span>') : '';
  return '<div class="m-card cur"><div class="m-ic">' + esc(m.giver.charAt(0)) + '</div><div class="m-main"><div class="m-title">' + esc(m.name) +
    '<span class="m-pill gold">$' + Math.round(m.reward * diffCfg().reward) + '</span>' + act + '</div><div class="m-sub">' + esc(m.brief) + '</div><div class="m-sub">Contact: ' + esc(m.giver) + ' in ' +
    esc(md ? md.name : m.map) + '. Look for the ' + (salt ? 'amber' : 'cyan') + ' letter marker, stand on it and press USE.</div></div>' +
    (m.map === S.mapId ? '' : '<div class="m-acts"><button class="btn small" data-act="travel" data-map="' + esc(m.map) + '"' + (S.mission ? ' disabled' : '') + '>Travel there</button></div>') + '</div>';
}
function chaptersHtml(list, done, salt) {
  var h = '', i, sm, cls, md, sub;
  for (i = 0; i < list.length; i++) {
    sm = list[i]; cls = i < done ? ' done' : (i === done ? ' cur' : '');
    md = getMapDef(sm.map);
    sub = (salt ? SALT_ACTS[Math.floor(i / 3)] + ' · ' : '') + (md ? md.name : sm.map) + ' · ' + sm.giver + (i >= done ? ' · $' + Math.round(sm.reward * diffCfg().reward) : '');
    h += '<div class="m-card' + cls + '"><div class="m-ic">' + (i < done ? '&#10003;' : (i + 1)) + '</div><div class="m-main"><div class="m-title">' + esc(sm.name) +
      '</div><div class="m-sub">' + esc(sub) + '</div></div></div>';
  }
  return h;
}
function endingsHtml() {
  var h = '', i;
  if (save.salt < SALT.length) return '';
  if (save.saltEnding) {
    for (i = 0; i < SALT_ENDINGS.length; i++) if (SALT_ENDINGS[i].id === save.saltEnding) return '<div class="m-card done"><div class="m-ic">&#9733;</div><div class="m-main"><div class="m-title">Ending: ' + esc(SALT_ENDINGS[i].name) + '</div><div class="m-sub">' + esc(SALT_ENDINGS[i].brief) + '</div></div></div>';
  }
  h += '<div class="m-note">The Salt Ledger is complete. Choose how the story ends. You can pick only one ending.</div><div style="height:6px"></div>';
  for (i = 0; i < SALT_ENDINGS.length; i++) {
    h += '<div class="m-card"><div class="m-ic">' + (i + 1) + '</div><div class="m-main"><div class="m-title">' + esc(SALT_ENDINGS[i].name) + '</div><div class="m-sub">' + esc(SALT_ENDINGS[i].brief) + '</div></div>' +
      '<div class="m-acts"><button class="btn small gold" data-act="ending" data-val="' + SALT_ENDINGS[i].id + '">Choose</button></div></div>';
  }
  return h;
}
function sagaEndingsHtml() {
  var h = '', i;
  if (save.story < STORY.length) return '';
  if (save.sagaEnding) {
    for (i = 0; i < SAGA_ENDINGS.length; i++) if (SAGA_ENDINGS[i].id === save.sagaEnding) return '<div class="m-card done"><div class="m-ic">&#9733;</div><div class="m-main"><div class="m-title">Saga ending: ' + esc(SAGA_ENDINGS[i].name) + '</div><div class="m-sub">' + esc(SAGA_ENDINGS[i].brief) + '</div></div></div>';
  }
  h += '<div class="m-note">All ' + STORY.length + ' OMNIVERSE missions are done. Choose how the saga ends. You can pick only one ending.</div><div style="height:6px"></div>';
  for (i = 0; i < SAGA_ENDINGS.length; i++) {
    h += '<div class="m-card"><div class="m-ic">' + (i + 1) + '</div><div class="m-main"><div class="m-title">' + esc(SAGA_ENDINGS[i].name) + '</div><div class="m-sub">' + esc(SAGA_ENDINGS[i].brief) + '</div></div>' +
      '<div class="m-acts"><button class="btn small gold" data-act="sagaend" data-val="' + SAGA_ENDINGS[i].id + '">Choose</button></div></div>';
  }
  return h;
}
function tabStory() {
  var h = '', idx = save.story, sIdx = save.salt, m = STORY[idx], sm = SALT[sIdx];
  h += activeMissionHtml();
  h += '<div class="m-h">The Salt Ledger · ' + Math.min(sIdx, SALT.length) + ' / ' + SALT.length + ' chapters</div>';
  h += '<div class="m-note">San Aurelio storyline from the manifest: Act I · The Paper, Act II · The Interest, Act III · The Void. Finale: Erosion in Casco Viejo. ' + SALT_ENDINGS.length + ' endings.</div><div style="height:8px"></div>';
  if (sm) h += sagaCard(sm, true); else h += endingsHtml();
  h += '<div class="m-h">All Salt Ledger chapters</div>' + chaptersHtml(SALT, sIdx, true);
  h += '<div class="m-h">OMNIVERSE saga · ' + Math.min(idx, STORY.length) + ' / ' + STORY.length + ' complete</div>';
  if (m) h += sagaCard(m, false);
  else if (!S.mission) h += sagaEndingsHtml();
  h += '<div class="m-h">All OMNIVERSE chapters</div>' + chaptersHtml(STORY, idx, false);
  h += '<div class="m-stats">' + statsHtml() + '</div>';
  return h;
}

function tabJobs() {
  var h = '', i, j;
  h += '<div class="m-h">Job Board · playable forever</div>';
  h += activeMissionHtml();
  if (S.mission) h += '<div class="m-note">Finish or abandon your current mission to start a job.</div><div style="height:8px"></div>';
  h += '<div class="m-note">Every job starts on the district you are in now: <b>' + esc(S.world.name) + '</b>. Pay grows with story progress. This is the offline version of online-mode work — no internet needed.</div><div style="height:8px"></div>';
  for (i = 0; i < JOB_MENU.length; i++) {
    j = JOB_MENU[i];
    h += '<div class="m-card"><div class="m-ic">' + j[1] + '</div><div class="m-main"><div class="m-title">' + esc(j[2]) +
      '<span class="m-pill green">$' + jobReward(j[4]) + '</span></div><div class="m-sub">' + esc(j[3]) + '</div></div>' +
      '<div class="m-acts"><button class="btn small gold" data-act="job" data-kind="' + j[0] + '"' + (S.mission ? ' disabled' : '') + '>Start</button></div></div>';
  }
  return h;
}

function tabEmpire() {
  var h = '', i, k, BD, idx, total = 0, other = 0;
  h += '<div class="m-h">Your empire · ' + BIZ.length + ' fronts</div>';
  h += '<div class="m-note">Businesses make money on their own while you play, even while you are in a mission. Visit them on the map, or collect here.</div><div style="height:8px"></div>';
  for (i = 0; i < save.biz.length; i++) {
    var b = save.biz[i]; BD = null;
    for (k = 0; k < BIZ.length; k++) if (BIZ[k].id === b.id) BD = BIZ[k];
    if (!BD) continue;
    idx = getMapDef(b.map);
    total += Math.floor(b.pending);
    h += '<div class="m-card"><div class="m-ic" style="color:' + BD.color + '">' + BD.code + '</div><div class="m-main"><div class="m-title">' + esc(BD.name) +
      '<span class="m-pill green">' + fmtMoney(Math.floor(b.pending)) + ' ready</span></div><div class="m-sub">' + esc(idx ? idx.name : b.map) + ' · ' + fmtMoney(BD.rate) +
      '/sec · safe cap ' + fmtMoney(BD.cap) + '</div></div><div class="m-acts"><button class="btn small good" data-act="collectbiz" data-id="' + BD.id + '"' + (b.pending < 1 ? ' disabled' : '') + '>Collect</button></div></div>';
  }
  if (save.biz.length) h += '<div style="margin:8px 0 4px"><button class="btn small" data-act="collectall"' + (total < 1 ? ' disabled' : '') + '>Collect all (' + fmtMoney(total) + ')</button></div>';
  h += '<div class="m-h">Buy a business in ' + esc(S.world.name) + '</div>';
  for (k = 0; k < BIZ.length; k++) {
    BD = BIZ[k];
    if (bizIndexForSave(BD.id) >= 0) {
      h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(BD.name) + '<span class="m-pill blue">Owned</span></div><div class="m-sub">One ' + esc(BD.name) + ' per profile. Collect its income above.</div></div></div>';
      continue;
    }
    other += BD.price;
    h += '<div class="m-card"><div class="m-ic" style="color:' + BD.color + '">' + BD.code + '</div><div class="m-main"><div class="m-title">' + esc(BD.name) +
      '<span class="m-pill gold">' + fmtMoney(BD.price) + '</span></div><div class="m-sub">Makes ' + fmtMoney(BD.rate) + ' every second (up to ' + fmtMoney(BD.cap) +
      '). Will be placed in ' + esc(S.world.name) + '.</div></div><div class="m-acts"><button class="btn small primary" data-act="buybiz" data-k="' + k + '"' + (save.money < BD.price ? ' disabled' : '') + '>Buy</button></div></div>';
  }
  void other;
  return h;
}

function tabGarage() {
  var h = '', i, g = garageOf(S.mapId), t, D, owned;
  h += '<div class="m-h">Garage · ' + esc(S.world.name) + '</div>';
  h += '<div class="m-note">Order a car and it is delivered next to you (stand on foot first). Custom maps get their own garage.</div><div style="height:8px"></div>';
  if (!g.length) h += '<div class="m-note">This garage is empty. Buy a vehicle below.</div><div style="height:6px"></div>';
  for (i = 0; i < g.length; i++) {
    D = VEHICLES[g[i]]; if (!D) continue;
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(D.name) + '</div><div class="m-sub">Top speed ' + D.max + ' · grip ' + Math.round(D.max ? D.hp : 0) + ' hp</div></div><div class="m-acts"><button class="btn small good" data-act="order" data-veh="' + g[i] + '">Order here</button></div></div>';
  }
  h += '<div class="m-h">Vehicle shop (adds to this garage)</div>';
  for (t in VEHICLES) {
    if (t === 'police') continue;
    D = VEHICLES[t];
    owned = g.indexOf(t) >= 0;
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(D.name) + '<span class="m-pill gold">' + fmtMoney(D.price) + '</span>' + (owned ? '<span class="m-pill blue">In garage</span>' : '') +
      '</div><div class="m-sub">Speed ' + D.max + ' · accel ' + D.accel + ' · armor ' + D.hp + '</div></div><div class="m-acts"><button class="btn small primary" data-act="buycar" data-veh="' + t + '"' + (save.money < D.price ? ' disabled' : '') + '>Buy</button></div></div>';
  }
  h += '<div class="m-h">Character look</div>';
  h += '<div class="m-note">Tap a color to change your outfit. It is saved with your progress.</div><div style="height:6px"></div>';
  h += '<div class="ed-wrap">' + '<div class="ed-side"><div class="ed-field"><label>Shirt</label><div>' + swatchHtml('shirt', SHIRTS) + '</div></div>' +
    '<div class="ed-field"><label>Pants</label><div>' + swatchHtml('pants', PANTS) + '</div></div>' +
    '<div class="ed-field"><label>Skin</label><div>' + swatchHtml('skin', SKINS) + '</div></div></div></div>';
  return h;
}
function swatchHtml(key, list) {
  var h = '', i, on;
  for (i = 0; i < list.length; i++) {
    on = save.outfit[key] === list[i];
    h += '<button data-act="look" data-key="' + key + '" data-val="' + list[i] + '" title="' + list[i] + '" style="width:30px;height:30px;margin:0 6px 6px 0;border-radius:8px;background:' + list[i] +
      ';border:2px solid ' + (on ? '#ffd23f' : 'rgba(255,255,255,.25)') + ';cursor:pointer;padding:0;vertical-align:top"></button>';
  }
  return h;
}

var wheelOpen = false;
function showWeaponWheel(on) {
  wheelOpen = !!on;
  if (!el.weaponWheel) return;
  if (!on) { el.weaponWheel.classList.add('hidden'); return; }
  var h = '<h3>Weapon Wheel — tap a weapon</h3><div>Keys 1-9 pick a slot · Q/R cycle · T uses streak</div>', i, j;
  for (i = 0; i < WEAPON_CATS.length; i++) {
    var cat = WEAPON_CATS[i], list = weaponsInCat(cat.id), any = false;
    for (j = 0; j < list.length; j++) if (save.weapons.owned.indexOf(list[j].id) >= 0) any = true;
    if (!any) continue;
    h += '<div class="ww-cat">' + cat.key + ' · ' + cat.name + '</div>';
    for (j = 0; j < list.length; j++) {
      var w = list[j];
      if (save.weapons.owned.indexOf(w.id) < 0) continue;
      h += '<button data-wheel="' + w.id + '"' + (save.weapons.weapon === w.id ? ' class="on"' : '') + '>' +
        esc(w.name) + (w.melee ? '' : ' · ' + (save.weapons.ammo[w.id] || 0)) + '</button>';
    }
  }
  el.weaponWheel.innerHTML = h;
  el.weaponWheel.classList.remove('hidden');
  var btns = el.weaponWheel.querySelectorAll('button');
  for (i = 0; i < btns.length; i++) (function (b) {
    b.addEventListener('click', function () { switchWeapon(b.getAttribute('data-wheel')); showWeaponWheel(false); saveGame(); });
  })(btns[i]);
}
function tabGear() {
  var h = '', i, j, id, owned, ammo, wd, cost, missing, cur = weaponStats(save.weapons.weapon), cust = weaponCustom(save.weapons.weapon);
  h += '<div class="m-h">Weapons (' + WEAPONS.length + ') · ' + fmtMoney(save.money) + '</div>';
  h += '<div class="m-note">Hold Tab or tap GUNS for the weapon wheel. Keys 1-9 = slots. Pawn shops refill your current weapon for $60.</div>';
  for (i = 0; i < WEAPON_CATS.length; i++) {
    var cat = WEAPON_CATS[i], list = weaponsInCat(cat.id);
    h += '<div class="m-h">' + cat.key + ' · ' + cat.name + '</div>';
    for (j = 0; j < list.length; j++) {
      wd = weaponStats(list[j].id); id = wd.id;
      owned = save.weapons.owned.indexOf(id) >= 0;
      ammo = save.weapons.ammo[id] || 0;
      h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(wd.name) +
        (owned && !wd.melee ? '<span class="m-pill blue">' + ammo + ' / ' + wd.ammoMax + '</span>' : '') +
        (!owned && wd.price ? '<span class="m-pill gold">' + fmtMoney(wd.price) + '</span>' : '') +
        '</div><div class="m-sub">' + esc(wd.desc || '') + ' Damage ' + wd.dmg +
        (wd.melee ? ' · melee' : wd.auto ? ' · automatic' : wd.burst ? ' · burst' : ' · semi-auto') +
        (wd.blast ? ' · explodes' : '') + (wd.stun ? ' · stuns' : '') + (wd.quiet ? ' · quiet' : '') +
        '</div></div><div class="m-acts">';
      if (owned) {
        h += (save.weapons.weapon === id ? '<span class="m-pill green">Equipped</span>' :
          '<button class="btn small" data-act="equip" data-gun="' + id + '">Equip</button>');
        if (!wd.melee && ammo < wd.ammoMax) {
          missing = wd.ammoMax - ammo; cost = Math.ceil(missing * (AMMO_PRICE[id] || 1));
          h += '<button class="btn small" data-act="refill" data-gun="' + id + '"' + (save.money < cost ? ' disabled' : '') + '>Refill ' + fmtMoney(cost) + '</button>';
        }
      } else if (wd.price) {
        h += '<button class="btn small primary" data-act="buygun" data-gun="' + id + '"' + (save.money < wd.price ? ' disabled' : '') + '>Buy</button>';
      }
      h += '</div></div>';
    }
  }
  /* Custom shop for equipped weapon: camos/tints + attachments */
  h += '<div class="m-h">Custom shop — ' + esc(cur.name) + '</div>';
  h += '<div class="m-note">Camo / tint (tracer color):</div><div>';
  for (i = 0; i < WEAPON_TINTS.length; i++) {
    var t = WEAPON_TINTS[i], on = cust.tint === t.id;
    h += '<button class="btn small' + (on ? ' good' : '') + '" data-act="tint" data-val="' + t.id + '"' +
      (!on && save.money < t.price ? ' disabled' : '') + '>' + esc(t.name) + (on ? ' ✓' : t.price ? ' ' + fmtMoney(t.price) : '') + '</button> ';
  }
  h += '</div><div class="m-note">Attachments & upgrades:</div>';
  for (i = 0; i < WEAPON_UPGRADES.length; i++) {
    var u = WEAPON_UPGRADES[i], lvl = cust.up[u.id] || 0;
    cost = Math.round(u.base * (lvl + 1) * (1 + (cur.price || 1000) / 20000));
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(u.name) +
      '<span class="m-pill blue">Lv ' + lvl + '/' + u.max + '</span></div><div class="m-sub">' + esc(u.desc) +
      '</div></div><div class="m-acts">' +
      (lvl >= u.max ? '<span class="m-pill green">Max</span>' :
        '<button class="btn small primary" data-act="upgrade" data-val="' + u.id + '"' + (save.money < cost ? ' disabled' : '') + '>Buy ' + fmtMoney(cost) + '</button>') +
      '</div></div>';
  }
  h += '<div class="m-h">Streak rewards · ' + (S.streak || 0) + ' defeats</div>';
  for (i = 0; i < STREAKS.length; i++) {
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(STREAKS[i].name) +
      '<span class="m-pill ' + ((S.streak || 0) >= STREAKS[i].need ? 'green' : 'blue') + '">' + STREAKS[i].need + ' defeats</span></div>' +
      '<div class="m-sub">' + esc(STREAKS[i].desc) + '</div></div></div>';
  }
  h += '<div class="m-note">Press T or tap STREAK to use the best ready reward.</div>';
  h += '<div class="m-h">Body armor</div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Armor<span class="m-pill blue">' + Math.floor(S.player.armor) + ' / 100</span></div><div class="m-sub">Absorbs part of every hit. +50 armor.</div></div><div class="m-acts"><button class="btn small primary" data-act="armor"' + (save.money < ARMOR_PRICE || S.player.armor >= 100 ? ' disabled' : '') + '>Buy ' + fmtMoney(ARMOR_PRICE) + '</button></div></div>';
  h += '<div class="m-note">Keys: Tab weapon wheel · 1-9 slots · Q / R cycle · F or J fires · T streak · E uses.</div>';
  return h;
}

function tabMap() {
  var h = '', i, maps = allMaps(), m, th, cur, wc, row, j, ch;
  h += '<div class="m-h">Districts & maps</div>';
  h += '<div class="m-note">Travel is free. Create your own maps in the Editor tab — they show up here and play exactly like the built-in ones.</div><div style="height:8px"></div>';
  for (i = 0; i < maps.length; i++) {
    m = maps[i]; th = THEMES[m.theme] || THEMES.solara; cur = m.id === S.mapId;
    wc = { b: 0, p: 0, k: 0, w: 0, x: 0 };
    for (j = 0; j < m.rows.length; j++) for (var c = 0; c < m.rows[j].length; c++) { ch = m.rows[j].charAt(c); if (wc[ch] !== undefined) wc[ch]++; }
    row = '';
    h += '<div class="m-card' + (cur ? ' active' : '') + '"><div class="m-ic">' + esc((m.name || '?').charAt(0)) + '</div><div class="m-main"><div class="m-title">' + esc(m.name) +
      (cur ? '<span class="m-pill green">You are here</span>' : '') + (m.custom ? '<span class="m-pill gold">Custom</span>' : '') + '</div><div class="m-sub">' + esc(th.label) + ' · blocks ' + wc.b +
      ' · parks ' + wc.p + ' · parking ' + wc.k + ' · water ' + wc.w + '</div></div>' +
      (cur ? '' : '<div class="m-acts"><button class="btn small primary" data-act="travel" data-map="' + esc(m.id) + '"' + (S.mission ? ' disabled' : '') + '>Travel</button></div>') + '</div>';
  }
  void row;
  return h;
}

function edDef() {
  return { id: ed.id || 'preview', name: ed.name || 'Preview', theme: ed.theme, rows: ed.rows, safe: [1, 1], spray: [6, 2], bizAt: [[2, 2], [5, 2], [2, 5], [5, 5]], custom: true };
}
function edGridHtml() {
  var h = '<div id="edGrid">', i, j, ch;
  for (j = 0; j < 8; j++) for (i = 0; i < 8; i++) {
    ch = ed.rows[j].charAt(i) || 'b';
    h += '<button class="ed-cell ' + ch + '" data-act="edcell" data-i="' + i + '" data-j="' + j + '" title="building, park, parking, water, plaza">' + ch.toUpperCase() + '</button>';
  }
  return h + '</div>';
}
function tabEditor() {
  if (!ed) ed = newEd();
  var h = '', i, m, th = THEMES[ed.theme] || THEMES.solara;
  h += '<div class="m-h">Map designer</div>';
  h += '<div class="m-note">Tap a cell to cycle its type. Add roads are fixed around each block. Name your city, pick a look, save it, then play it.</div><div style="height:8px"></div>';
  if (save.customMaps.length) {
    h += '<div class="m-h">Your maps</div>';
    for (i = 0; i < save.customMaps.length; i++) {
      m = save.customMaps[i];
      h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(m.name) + '</div><div class="m-sub">' + esc((THEMES[m.theme] || THEMES.solara).label) + '</div></div><div class="m-acts">' +
        '<button class="btn small" data-act="edload" data-id="' + esc(m.id) + '">Edit</button>' +
        '<button class="btn small good" data-act="edplay" data-id="' + esc(m.id) + '">Play</button>' +
        '<button class="btn small danger" data-act="eddel" data-id="' + esc(m.id) + '">Delete</button></div></div>';
    }
  }
  h += '<div class="ed-wrap"><div>' + edGridHtml() + '<div class="ed-legend" style="margin-top:8px"><i style="background:#c98f5a"></i>B building &nbsp; <i style="background:#6fb064"></i>P park &nbsp; <i style="background:#7d828c"></i>K parking &nbsp; <i style="background:#4a9fd0"></i>W water &nbsp; <i style="background:#d8d3c4"></i>X plaza</div></div>';
  h += '<div class="ed-side">';
  h += '<div class="ed-field"><label for="edName">Map name</label><input id="edName" class="inp" maxlength="24" value="' + esc(ed.name) + '"></div>';
  h += '<div class="ed-field"><label for="edTheme">Look</label><select id="edTheme" class="inp">';
  for (i in THEMES) h += '<option value="' + i + '"' + (i === ed.theme ? ' selected' : '') + '>' + esc(THEMES[i].label) + '</option>';
  h += '</select></div>';
  h += '<div class="ed-field"><canvas id="edPrev" width="256" height="256"></canvas></div>';
  h += '<div class="m-acts" style="justify-content:flex-start;margin-bottom:10px">' +
    '<button class="btn small primary" data-act="edsave">Save map</button>' +
    '<button class="btn small good" data-act="edplay">Save &amp; play</button>' +
    '<button class="btn small" data-act="ednew">New map</button></div>';
  h += '<div class="ed-field"><label for="edJson">Share / import (JSON)</label><textarea id="edJson" class="inp" rows="3" spellcheck="false">' + esc(edJsonBox) + '</textarea></div>';
  h += '<div class="m-acts" style="justify-content:flex-start"><button class="btn small" data-act="edexport">Export to box</button><button class="btn small" data-act="edimport">Import from box</button></div>';
  if (edMsg) h += '<div class="m-note" style="margin-top:8px;color:#ffe08a">' + esc(edMsg) + '</div>';
  h += '</div></div>';
  void th;
  return h;
}
function newEd() {
  return {
    id: null, name: 'My City', theme: 'solara', msg: '',
    rows: ['bbbbpbbb', 'bkbbbbbb', 'bbbbbbkb', 'bppbbbbb', 'bbbbkbbb', 'bkbbbbpb', 'bbbbbbbb', 'bbbbkbbb']
  };
}
function bindEditor() {
  var n = $('edName'), t = $('edTheme'), p = $('edPrev');
  if (n) n.addEventListener('input', function () { ed.name = n.value; });
  if (t) t.addEventListener('change', function () { ed.theme = t.value; drawMapPreview(p, edDef()); });
  if (p) drawMapPreview(p, edDef());
  edMsg = '';
}
function saveEd() {
  if (!ed) return false;
  var name = (ed.name || '').replace(/^\s+|\s+$/g, '') || 'Custom map';
  ed.name = name;
  var rows = [], i, r;
  for (i = 0; i < 8; i++) {
    r = (ed.rows[i] || 'bbbbbbbb').slice(0, 8);
    while (r.length < 8) r += 'b';
    rows.push(r);
  }
  ed.rows = rows;
  if (!ed.id) ed.id = 'c' + Date.now();
  var found = -1, k;
  for (k = 0; k < save.customMaps.length; k++) if (save.customMaps[k].id === ed.id) found = k;
  var rec = { id: ed.id, name: name, theme: THEMES[ed.theme] ? ed.theme : 'solara', rows: rows };
  if (found >= 0) save.customMaps[found] = rec; else save.customMaps.push(rec);
  clearWorldCache();
  saveGame();
  return true;
}

function titleCaseId(id) { return String(id).replace(/_/g, ' '); }
function tabCodex() {
  var M = window.SAN_AURELIO_MANIFEST, h = '', i, f, d, st, built = 0, part = 0, maps = allMaps(), md, cur;
  if (!M) return '<div class="m-note">The San Aurelio manifest is not loaded.</div>';
  h += '<div class="m-h">' + esc(M.title) + ' · v' + esc(M.version) + '</div>';
  h += '<div class="m-note">The plan attached to this project: ' + M.districts.length + ' districts, ' + M.features.length + ' catalogued features, floor device ' + esc(M.hard_constraints.floor_device) + '. The manifest is the plan. Only the features marked <b>Built</b> or <b>Partly</b> are playable in this game now.</div>';
  h += '<div class="m-h">Districts (' + maps.length + ' playable maps)</div>';
  for (i = 0; i < M.districts.length; i++) {
    d = M.districts[i]; md = getMapDef(d.id); cur = d.id === S.mapId;
    h += '<div class="m-card' + (cur ? ' active' : '') + '"><div class="m-ic">' + esc((md ? md.name : d.id).charAt(0)) + '</div><div class="m-main"><div class="m-title">' + esc(md ? md.name : titleCaseId(d.id)) +
      (cur ? '<span class="m-pill green">You are here</span>' : '') + '<span class="m-pill blue">' + esc(d.phase) + '</span></div><div class="m-sub">' + esc(d.role) + '</div></div>' +
      (cur ? '' : '<div class="m-acts"><button class="btn small" data-act="travel" data-map="' + esc(d.id) + '"' + (S.mission ? ' disabled' : '') + '>Travel</button></div>') + '</div>';
  }
  h += '<div class="m-h">The Salt Ledger</div><div class="m-note">' + esc(M.story.engine) + ' ' + esc(M.story.ending_shape) + '<br>Acts: ' + esc(M.story.acts.join(' → ')) + ' · ' + M.story.chapters + ' chapters · Endings: ' + esc(M.story.endings.join(', ')) + '. Finale "Erosion" is in Casco Viejo. Play it from the Story tab.</div>';
  for (i = 0; i < M.features.length; i++) { st = FEATURE_STATUS[M.features[i].id] || 'Not built'; if (st === 'Built') built++; else if (st === 'Partly') part++; }
  h += '<div class="m-h">Features · ' + built + ' built, ' + part + ' partly built, ' + (M.features.length - built - part) + ' not built</div>';
  for (i = 0; i < M.features.length; i++) {
    f = M.features[i]; st = FEATURE_STATUS[f.id] || 'Not built';
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + esc(f.id) + ' · ' + esc(titleCaseId(f.name)) + '<span class="m-pill ' + (st === 'Built' ? 'green' : (st === 'Partly' ? 'gold' : '')) + '">' + st + '</span></div><div class="m-sub">' + esc(f.cat) + '</div></div></div>';
  }
  h += '<div class="m-h">Hard constraints &amp; budgets</div><div class="m-note">Floor device: ' + esc(M.hard_constraints.floor_device) + ' (' + esc(M.hard_constraints.floor_spec.cpu) + ', ' + M.hard_constraints.floor_spec.ram_gb + ' GB RAM, ' + esc(M.hard_constraints.floor_spec.display) + '). Android floor in the manifest: API ' + M.hard_constraints.min_sdk + '; this game is made for Android 4.4 and newer (Chrome or Samsung Internet) on phones and tablets from 7 to 14 inches. Frame budget: ' + M.budgets.thresholds.frame_ms.top_down + ' ms top-down / ' + M.budgets.thresholds.frame_ms.poly + ' ms. Actor ceiling top-down: ' + M.hard_constraints.hard_actor_ceiling.top_down + '.</div>';
  h += '<div class="m-h">Gaps &amp; refusals</div><div class="m-note">' + M.gaps.length + ' gaps logged (' + M.irreducible_risks.length + ' irreducible), ' + M.refusals.length + ' refusals with substitutions listed in the manifest. Not built here: aircraft, boats, the 70 adversary modes, live lobbies, film and radio streams, cheat codes, and the engine pipeline (the manifest suggests Godot; this build is an HTML canvas game).</div>';
  return h;
}

function tabSettings() {
  var h = '', s = save.settings, q = s.quality;
  h += '<div class="m-h">Sound & display</div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Sound effects</div><div class="m-sub">Gunfire, pickups, sirens. All sounds are made in your browser.</div></div><div class="m-acts"><button class="btn small ' + (s.sound ? 'good' : '') + '" data-act="setting" data-key="sound" data-val="' + (s.sound ? '0' : '1') + '">' + (s.sound ? 'On' : 'Off') + '</button></div></div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Touch controls</div><div class="m-sub">On-screen stick and buttons. Auto shows them on touch screens.</div></div><div class="m-acts">' +
    ['auto', 'on', 'off'].map(function (v) {
      return '<button class="btn small' + (s.touch === v ? ' good' : '') + '" data-act="setting" data-key="touch" data-val="' + v + '">' + v.toUpperCase() + '</button>';
    }).join('') + '</div></div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Graphics detail</div><div class="m-sub">Lower detail is faster on older tablets, like the Galaxy Tab 3. Picked for this device: ' + qName(guessQuality()) + '. Use LOW if the game feels slow.</div></div><div class="m-acts">' +
    [[0.55, 'LOW'], [0.8, 'MED'], [1, 'HIGH']].map(function (v) {
      return '<button class="btn small' + (Math.abs(q - v[0]) < 0.05 ? ' good' : '') + '" data-act="setting" data-key="quality" data-val="' + v[0] + '">' + v[1] + '</button>';
    }).join('') + '</div></div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Difficulty</div><div class="m-sub">Easy: enemies hit softer, pay is 80%. Normal: standard. Hard: enemies hit harder, pay is 130%.</div></div><div class="m-acts">' +
    ['easy', 'normal', 'hard'].map(function (v) {
      return '<button class="btn small' + ((s.difficulty || 'normal') === v ? ' good' : '') + '" data-act="setting" data-key="difficulty" data-val="' + v + '">' + DIFFICULTY[v].label.toUpperCase() + '</button>';
    }).join('') + '</div></div>';
  h += '<div class="m-h">Save</div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Progress</div><div class="m-sub">The game saves by itself every few seconds. It is stored on this device only.</div></div><div class="m-acts">' +
    '<button class="btn small good" data-act="save">Save now</button>' +
    '<button class="btn small ' + (resetArmed ? 'danger' : '') + '" data-act="reset">' + (resetArmed ? 'Tap again to erase' : 'Erase progress') + '</button></div></div>';
  h += '<div class="m-h">How to play</div><div class="m-note">' +
    'Keyboard: WASD or arrows move · F or J fires · E uses (enter car, start mission, collect) · Shift runs · Space is handbrake in a car, run on foot · Tab wheel, keys 1-9 slots, T streak · Q / R cycle weapons · H hover fly/land · V use ability · C cycle ability · X transform (werewolf, vampire, hybrid...) · Pink O portal = time/space travel · Esc opens this menu.<br>' +
    'Touch: left stick moves · FIRE shoots · USE does actions · RUN sprints on foot · BRAKE is the handbrake in a car. When you hold FIRE near an enemy, shots aim at them for you.<br>' +
    'Stars are your wanted level (up to seven): police chase you, and you lose them by staying away until the stars fade. Seven stars is the highest alert: a full manhunt. A respray at the purple P marker clears them for $200. The green S marker is your safehouse: it heals you and saves the game. Letter markers are your businesses.<br>' +
    'The cyan letter marker starts the next OMNIVERSE mission. The amber letter marker starts the next Salt Ledger chapter. Jobs and heists are on the Jobs tab and can be replayed forever. The Codex tab shows the San Aurelio manifest and what is built.<br>' +
    'Enterable buildings: teal letter markers are places you can walk into: a corner store, a bar, a diner, a pawn shop and a bank on every map. Stand on the marker on foot and press USE. Inside, walk to a register, safe, display case or vault and press USE to rob it. Safes, cases and the bank vault need you to stay close while they crack. Robbing raises your wanted level. Walk to the door and press USE to leave. There are no guns inside.<br>' +
    'Rob a passer-by: stand next to a person on the street and press USE. You take their cash and the people around you call the cops.</div>';
  return h;
}


function choiceRow(label, key, opts) {
  var h = '<div class="m-row"><div class="m-main"><div class="m-title">' + label + '</div><div>';
  for (var i = 0; i < opts.length; i++) {
    var on = save.character[key] === opts[i][0];
    h += '<button class="btn small' + (on ? ' good' : '') + '" data-act="char" data-key="' + key + '" data-val="' + opts[i][0] + '" style="margin:0 6px 6px 0">' + opts[i][1] + '</button>';
  }
  return h + '</div></div></div>';
}
function colorRow(label, key, list) {
  var h = '<div class="m-row"><div class="m-main"><div class="m-title">' + label + '</div><div>';
  for (var i = 0; i < list.length; i++) {
    var on = save.character[key] === list[i];
    h += '<button data-act="charcolor" data-key="' + key + '" data-val="' + list[i] + '" style="width:30px;height:30px;margin:0 6px 6px 0;border-radius:8px;background:' + list[i] + ';border:2px solid ' + (on ? '#ffd23f' : 'rgba(255,255,255,.25)') + ';cursor:pointer;padding:0"></button>';
  }
  return h + '</div></div></div>';
}
function tabCreator() {
  var c = save.character, h = '<div class="m-h">Character Creator</div>';
  h += '<div class="m-note">Woman or man: human, alien, werewolf, vampire, hybrid, witch, fairy, ghost, dragonkin, angel, mermaid. Press X in game to transform. Everything saves.</div>';
  h += '<div style="text-align:center"><canvas id="charPrev" width="220" height="300" style="background:#141a26;border-radius:14px"></canvas></div>';
  h += '<div class="m-row"><div class="m-main"><div class="m-title">Name</div><input id="charName" value="' + esc(c.name) + '" maxlength="18" style="font-size:18px;padding:8px;border-radius:8px;width:90%"></div>' +
    '<div class="m-acts"><button class="btn small good" data-act="charname">Save name</button><button class="btn small" data-act="charrandom">Random</button></div></div>';
  h += choiceRow('Who are you?', 'gender', CHARACTER_OPTIONS.gender);
  h += choiceRow('Species / Being', 'species', CHARACTER_OPTIONS.species);
  var bd = beingDef(c.species);
  h += '<div class="m-note">' + bd.icon + ' <b>' + bd.name + '</b> · Transform (X): ' + bd.transform + ' · Gift ability: ' + abilityDef(bd.gift).name + ' · Weakness: ' + bd.weakness + '</div>';
  h += choiceRow('Body type', 'body', CHARACTER_OPTIONS.body);
  h += choiceRow('Hair', 'hairStyle', CHARACTER_OPTIONS.hairStyle);
  h += choiceRow('Face', 'face', CHARACTER_OPTIONS.face);
  h += choiceRow('Eyes', 'eyes', CHARACTER_OPTIONS.eyes);
  h += choiceRow('Top', 'top', CHARACTER_OPTIONS.top);
  h += choiceRow('Bottoms', 'bottom', CHARACTER_OPTIONS.bottom);
  h += choiceRow('Accessory', 'accessory', CHARACTER_OPTIONS.accessory);
  h += choiceRow('Alien / creature trait', 'trait', CHARACTER_OPTIONS.trait);
  h += colorRow('Skin (human + alien colors)', 'skin', CHARACTER_COLORS.skin);
  h += colorRow('Hair color', 'hairColor', CHARACTER_COLORS.hair);
  h += colorRow('Eye color', 'eyeColor', CHARACTER_COLORS.eyes);
  h += colorRow('Top color', 'topColor', CHARACTER_COLORS.top);
  h += colorRow('Bottom color', 'bottomColor', CHARACTER_COLORS.bottom);
  h += colorRow('Shoes', 'shoes', CHARACTER_COLORS.shoes);
  h += colorRow('Accessory color', 'accessoryColor', CHARACTER_COLORS.accessory);
  return h;
}
function tabPets() {
  var ps = normalizePets(), h = '<div class="m-h">Pets</div>';
  h += '<div class="m-note">Adopt a pet. It follows you everywhere, even through portals. Feed and play to level up. Home: your safehouse.</div>';
  var i, p, t;
  for (i = 0; i < ps.owned.length; i++) {
    p = ps.owned[i]; t = petType(p.type);
    h += '<div class="m-card"><div class="m-ic">' + (t ? t.icon : '?') + '</div><div class="m-main"><div class="m-title">' + esc(p.name) +
      '<span class="m-pill blue">Lv ' + p.level + '</span>' + (ps.active === p.uid ? '<span class="m-pill green">With you</span>' : '') +
      '</div><div class="m-sub">' + (t ? t.name : p.type) + ' · Hunger ' + Math.round(p.hunger) + ' · Happy ' + Math.round(p.happy) + ' · Home: ' + esc(p.home || 'Safehouse') + '</div><div>';
    for (var ci = 0; ci < PET_COLORS.length; ci++) h += '<button data-act="petcolor" data-id="' + p.uid + '" data-val="' + PET_COLORS[ci] + '" style="width:24px;height:24px;margin:0 4px 4px 0;border-radius:7px;background:' + PET_COLORS[ci] + ';border:2px solid ' + (p.color === PET_COLORS[ci] ? '#ffd23f' : 'rgba(255,255,255,.25)') + ';cursor:pointer;padding:0"></button>';
    h += '</div><div>';
    for (var ai = 0; ai < PET_ACCESSORIES.length; ai++) h += '<button class="btn small' + (p.accessory === PET_ACCESSORIES[ai][0] ? ' good' : '') + '" data-act="petacc" data-id="' + p.uid + '" data-val="' + PET_ACCESSORIES[ai][0] + '" style="margin:0 4px 4px 0">' + PET_ACCESSORIES[ai][1] + '</button>';
    h += '</div></div><div class="m-acts">' +
      '<button class="btn small good" data-act="petactive" data-id="' + p.uid + '">Call</button>' +
      '<button class="btn small" data-act="petfeed" data-id="' + p.uid + '">Feed $10</button>' +
      '<button class="btn small" data-act="petplay" data-id="' + p.uid + '">Play</button>' +
      '<button class="btn small" data-act="pethome" data-id="' + p.uid + '">Send home</button></div></div>';
  }
  h += '<div class="m-h">Adopt</div>';
  for (i = 0; i < PET_TYPES.length; i++) {
    t = PET_TYPES[i];
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + t.icon + ' ' + t.name + '<span class="m-pill gold">' + fmtMoney(t.price) + '</span></div><div class="m-sub">' + t.desc + '</div></div>' +
      '<div class="m-acts"><button class="btn small primary" data-act="adoptpet" data-val="' + t.id + '"' + (save.money < t.price ? ' disabled' : '') + '>Adopt</button></div></div>';
  }
  ensureAbilitySave();
  h += '<div class="m-h">Abilities (press V to use, C to cycle, X to transform)</div>';
  for (i = 0; i < ABILITIES.length; i++) { var ab = ABILITIES[i], own = hasAbility(ab.id);
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + ab.icon + ' ' + ab.name + '<span class="m-pill">' + ab.kind + '</span>' + (save.abilities.active === ab.id ? '<span class="m-pill gold">equipped</span>' : '') + '</div><div class="m-sub">' + ab.desc + '</div></div>' +
      '<div class="m-acts"><button class="btn small ' + (own ? 'good' : 'primary') + '" data-act="ability" data-val="' + ab.id + '">' + (own ? 'Equip' : 'Unlock ' + fmtMoney(ab.price)) + '</button></div></div>'; }
  h += '<div class="m-h">Bonded creatures</div><div class="m-note">Bond with a creature and share its gift ability. Bond again to level up.</div>';
  for (i = 0; i < BOND_CREATURES.length; i++) { var bc = BOND_CREATURES[i], bonded = save.bond.creature === bc.id;
    h += '<div class="m-row"><div class="m-main"><div class="m-title">' + bc.icon + ' ' + bc.name + '<span class="m-pill">' + bc.era + '</span>' + (bonded ? '<span class="m-pill gold">bond Lv ' + save.bond.level + '</span>' : '') + '</div><div class="m-sub">' + bc.desc + '</div></div>' +
      '<div class="m-acts"><button class="btn small ' + (bonded ? 'good' : 'primary') + '" data-act="bond" data-val="' + bc.id + '">' + (bonded ? 'Bond more' : 'Bond ' + fmtMoney(bc.price)) + '</button></div></div>'; }
  h += '<div class="m-h">Time &amp; space</div><div class="m-note">Era: <b>' + esc(save.era || 'present') + '</b> · Rebirths: ' + (save.rebirths || 0) + '. Plataforma 9 time machine walks every era in order: Beyond Space-Time, Dinosaurs, Stone, Bronze, Sun Kingdom, Myth, Iron, Gods/Goddess War, Marble Coast, Eagle Empire, Castle Kingdom, Art City, Wild West, Lamp City, 1925, 1955, 1985, 2050, 2099, 2200, 2500, alien planet, home. Centro portal: alien planet. Your life, money, pets, abilities and character carry through every era and rebirth.</div>';
  h += '<div class="m-h">Timeline: BC → AD → 2500 and beyond</div>';
  for (i = 0; i < TIMELINE.length; i++) { var te = TIMELINE[i];
    h += '<div class="m-row"><div class="m-main"><div class="m-title">🕰️ ' + esc(timelineLabel(te)) + (save.era === te.id ? '<span class="m-pill gold">you are here</span>' : '') + '</div><div class="m-sub">' + esc(te.desc) + '</div></div>' +
      '<div class="m-acts"><button class="btn small primary" data-act="travel" data-map="' + te.map + '"' + (S.mission ? ' disabled' : '') + '>Travel</button></div></div>'; }
  h += '<div class="m-h">Before you existed: young parents</div><div class="m-note">Choose one gentle thing to do for your young mom and dad. It echoes into every rebirth.' + (save.familyChoice ? ' Chosen: <b>' + esc(familyChoice(save.familyChoice).name) + '</b>.' : '') + '</div>';
  for (i = 0; i < FAMILY_CHOICES.length; i++) { var fc2 = FAMILY_CHOICES[i];
    h += '<div class="m-row"><div class="m-main"><div class="m-title">💛 ' + fc2.name + '</div><div class="m-sub">' + fc2.desc + ' Rebirth gift: ' + fc2.rebirth + '.</div></div>' +
      '<div class="m-acts"><button class="btn small ' + (save.familyChoice === fc2.id ? 'good' : 'primary') + '" data-act="family" data-val="' + fc2.id + '">Choose</button></div></div>'; }
  h += '<div class="m-h">Advice from your future self &amp; children</div>';
  var adv = futureAdvice(save);
  for (i = 0; i < adv.length; i++) h += '<div class="m-row"><div class="m-main"><div class="m-title">🔮 ' + esc(adv[i].who) + '</div><div class="m-sub">' + esc(adv[i].text) + '</div></div></div>';
  for (i = 0; i < ERA_MISSIONS.length; i++) h += '<div class="m-row"><div class="m-main"><div class="m-title">' + ERA_MISSIONS[i].name + '</div><div class="m-sub">' + ERA_MISSIONS[i].desc + '</div></div></div>';
  return h;
}
function renderMenu(tab) {
  var h = '';
  if (tab === 'story') h = tabStory();
  else if (tab === 'jobs') h = tabJobs();
  else if (tab === 'empire') h = tabEmpire();
  else if (tab === 'garage') h = tabGarage();
  else if (tab === 'gear') h = tabGear();
  else if (tab === 'creator') h = tabCreator();
  else if (tab === 'pets') h = tabPets();
  else if (tab === 'map') h = tabMap();
  else if (tab === 'editor') h = tabEditor();
  else if (tab === 'codex') h = tabCodex();
  else h = tabSettings();
  el.menuBody.innerHTML = h;
  el.menuBody.scrollTop = 0;
  if (tab === 'editor') bindEditor();
  if (tab === 'creator') { var cp = $('charPrev'); if (cp && typeof drawCharacterPreview === 'function') drawCharacterPreview(cp, save.character); }
}

function handleMenuAction(act, t) {
  var id, k, kind, v, entry;
  if (act === 'travel') {
    if (travelTo(t.getAttribute('data-map'))) { closeMenu(); toast('Welcome to ' + S.world.name + '.', 'good'); }
    else renderMenu(menuTab);
    return;
  }
  if (act === 'job') { if (startJob(t.getAttribute('data-kind'))) closeMenu(); return; }
  if (act === 'ability') { unlockAbility(t.getAttribute('data-val')); renderMenu('pets'); return; }
  if (act === 'bond') { bondCreature(t.getAttribute('data-val')); renderMenu('pets'); return; }
  if (act === 'family') { applyFamilyChoice(t.getAttribute('data-val')); renderMenu('pets'); return; }
  if (act === 'ending') { if (chooseEnding(t.getAttribute('data-val'))) renderMenu('story'); return; }
  if (act === 'sagaend') { if (chooseSagaEnding(t.getAttribute('data-val'))) renderMenu('story'); return; }
  if (act === 'abandon') { abandonMission(); renderMenu(menuTab); return; }
  if (act === 'buybiz') { buyBiz(parseInt(t.getAttribute('data-k'), 10)); renderMenu('empire'); return; }
  if (act === 'collectbiz') {
    id = t.getAttribute('data-id');
    for (k = 0; k < save.biz.length; k++) if (save.biz[k].id === id) { collectBiz(save.biz[k]); break; }
    saveGame(); renderMenu('empire'); return;
  }
  if (act === 'collectall') { collectAllBiz(); renderMenu('empire'); return; }
  if (act === 'order') { orderVehicle(t.getAttribute('data-veh')); return; }
  if (act === 'buycar') { buyVehicle(t.getAttribute('data-veh')); renderMenu('garage'); return; }
  if (act === 'buygun') { buyGun(t.getAttribute('data-gun')); renderMenu('gear'); return; }
  if (act === 'refill') { refillAmmo(t.getAttribute('data-gun')); renderMenu('gear'); return; }
  if (act === 'equip') { switchWeapon(t.getAttribute('data-gun')); renderMenu('gear'); return; }
  if (act === 'look') {
    k = t.getAttribute('data-key'); v = t.getAttribute('data-val');
    if (k === 'shirt' || k === 'pants' || k === 'skin') { save.outfit[k] = v; S.player.outfit[k] = v; sfx('click'); saveGame(); }
    renderMenu(menuTab); return;
  }
  if (act === 'armor') { buyArmor(); renderMenu('gear'); return; }
  if (act === 'char' || act === 'charcolor') { save.character[t.getAttribute('data-key')] = t.getAttribute('data-val'); syncCharacter(); saveGame(); renderMenu('creator'); return; }
  if (act === 'charname') { var cn = $('charName'); if (cn && cn.value.trim()) save.character.name = cn.value.trim().slice(0, 18); syncCharacter(); saveGame(); toast('Name saved: ' + save.character.name, 'good'); renderMenu('creator'); return; }
  if (act === 'charrandom') { save.character = randomCharacter(); syncCharacter(); saveGame(); renderMenu('creator'); return; }
  if (act === 'adoptpet') { adoptPet(t.getAttribute('data-val')); renderMenu('pets'); return; }
  if (act === 'petfeed') { normalizePets().active = t.getAttribute('data-id'); spawnPetEntity(); feedPet(); renderMenu('pets'); return; }
  if (act === 'petplay') { normalizePets().active = t.getAttribute('data-id'); spawnPetEntity(); playPet(); renderMenu('pets'); return; }
  if (act === 'petactive' || act === 'pethome' || act === 'petcolor' || act === 'petacc') {
    var ps2 = normalizePets();
    for (k = 0; k < ps2.owned.length; k++) if (ps2.owned[k].uid === t.getAttribute('data-id')) {
      if (act === 'petactive') { ps2.active = ps2.owned[k].uid; spawnPetEntity(); toast(ps2.owned[k].name + ' is with you.', 'good'); }
      if (act === 'pethome') { if (ps2.active === ps2.owned[k].uid) ps2.active = null; S.pet = null; toast(ps2.owned[k].name + ' went home to the safehouse.', 'good'); }
      if (act === 'petcolor') ps2.owned[k].color = t.getAttribute('data-val');
      if (act === 'petacc') ps2.owned[k].accessory = t.getAttribute('data-val');
    }
    saveGame(); renderMenu('pets'); return;
  }
  if (act === 'tint') { buyTint(t.getAttribute('data-val')); renderMenu('gear'); return; }
  if (act === 'upgrade') { buyUpgrade(t.getAttribute('data-val')); renderMenu('gear'); return; }
  if (act === 'save') { saveGame(); toast('Game saved.', 'good'); sfx('cash'); return; }
  if (act === 'reset') {
    if (!resetArmed) { resetArmed = true; renderMenu('settings'); setTimeout(function () { if (resetArmed) { resetArmed = false; if (menuOpen && menuTab === 'settings') renderMenu('settings'); } }, 3500); return; }
    resetArmed = false;
    resetProfile();
    renderMenu('settings');
    return;
  }
  if (act === 'setting') {
    k = t.getAttribute('data-key'); v = t.getAttribute('data-val');
    if (k === 'sound') { save.settings.sound = v === '1'; ensureAudio(); if (save.settings.sound) sfx('click'); }
    else if (k === 'touch') { save.settings.touch = v; applyTouchSetting(); }
    else if (k === 'quality') { save.settings.quality = parseFloat(v) || 0.8; applyQualityToCanvas(); }
    else if (k === 'difficulty' && DIFFICULTY[v]) { save.settings.difficulty = v; }
    saveGame(); renderMenu('settings');
    return;
  }
  if (act === 'edcell') {
    if (!ed) return;
    var i = parseInt(t.getAttribute('data-i'), 10), j = parseInt(t.getAttribute('data-j'), 10);
    var cur = ed.rows[j].charAt(i) || 'b', next = ED_TYPES.charAt((ED_TYPES.indexOf(cur) + 1) % ED_TYPES.length);
    ed.rows[j] = ed.rows[j].substring(0, i) + next + ed.rows[j].substring(i + 1);
    t.className = 'ed-cell ' + next; t.textContent = next.toUpperCase();
    var p = $('edPrev'); if (p) drawMapPreview(p, edDef());
    sfx('click');
    return;
  }
  if (act === 'ednew') { ed = newEd(); edMsg = ''; renderMenu('editor'); return; }
  if (act === 'edload') {
    id = t.getAttribute('data-id');
    for (k = 0; k < save.customMaps.length; k++) if (save.customMaps[k].id === id) {
      var m = save.customMaps[k];
      ed = { id: m.id, name: m.name, theme: m.theme, rows: m.rows.slice(), msg: '' };
    }
    edMsg = ''; renderMenu('editor'); return;
  }
  if (act === 'edsave') { if (saveEd()) { edMsg = 'Saved "' + ed.name + '". Find it in the Maps tab.'; renderMenu('editor'); } return; }
  if (act === 'edplay') {
    var targetId = t.getAttribute('data-id');
    if (targetId) {
      if (travelTo(targetId)) { closeMenu(); toast('Now playing: ' + S.world.name, 'good'); }
    } else {
      if (saveEd()) { if (travelTo(ed.id)) { closeMenu(); toast('Now playing: ' + S.world.name, 'good'); } }
    }
    return;
  }
  if (act === 'eddel') {
    id = t.getAttribute('data-id');
    for (k = save.customMaps.length - 1; k >= 0; k--) if (save.customMaps[k].id === id) save.customMaps.splice(k, 1);
    if (ed && ed.id === id) ed = newEd();
    clearWorldCache();
    if (save.map === id) { save.map = 'solara'; loadMap('solara'); }
    saveGame(); renderMenu('editor');
    return;
  }
  if (act === 'edexport') {
    var box = $('edJson');
    if (box && ed) {
      edJsonBox = JSON.stringify({ name: ed.name, theme: ed.theme, rows: ed.rows });
      edMsg = 'Copied to the box. Select, copy and share it.';
      renderMenu('editor'); edMsg = '';
    }
    return;
  }
  if (act === 'edimport') {
    var box2 = $('edJson');
    if (!box2 || !box2.value) return;
    try {
      var o = JSON.parse(box2.value);
      if (!o || !o.rows || o.rows.length !== 8) throw new Error('bad');
      var rows = [], r, x, ch, ok = 'bpkwx';
      for (x = 0; x < 8; x++) {
        r = String(o.rows[x] || 'bbbbbbbb').slice(0, 8);
        while (r.length < 8) r += 'b';
        var rr2 = '';
        for (var y = 0; y < 8; y++) { ch = r.charAt(y); rr2 += ok.indexOf(ch) >= 0 ? ch : 'b'; }
        rows.push(rr2);
      }
      ed = { id: null, name: String(o.name || 'Imported map').slice(0, 24), theme: THEMES[o.theme] ? o.theme : 'solara', rows: rows, msg: '' };
      edJsonBox = box2.value;
      edMsg = 'Map loaded from the box. Tap "Save map" to keep it.';
    } catch (e) { edMsg = 'That text is not a valid map. Use "Export to box" on a map first.'; }
    renderMenu('editor'); edMsg = '';
    return;
  }
  void entry;
}

/* ---------------- shop actions ---------------- */
function orderVehicle(type) {
  var P = S.player, W = S.world, B = W.B, t, a, r, x, y, px, py, D = VEHICLES[type];
  if (!D) return;
  if (P.veh) { toast('Exit your vehicle first.', 'bad'); return; }
  x = clamp(Math.round(P.x / B), 0, W.n) * B + 30;
  y = clamp(Math.round(P.y / B), 0, W.n) * B + 30;
  if (!spotFree(x, y, 30)) {
    x = P.x; y = P.y;
    for (t = 0; t < 24; t++) {
      a = Math.random() * TAU; r = 70 + t * 5;
      px = P.x + Math.cos(a) * r; py = P.y + Math.sin(a) * r;
      if (dist(px, py, P.x, P.y) < 240 && spotFree(px, py, 30)) { x = px; y = py; break; }
    }
  }
  if (!spotFree(x, y, 30)) { toast('No room to deliver the vehicle here. Move to a road.', 'bad'); return; }
  var v = makeVehicle(type, x, y, 0);
  S.vehicles.push(v);
  toast(D.name + ' delivered from your garage.', 'good');
  sfx('cash');
  closeMenu();
}
function buyVehicle(type) {
  var D = VEHICLES[type];
  if (!D || !D.price) return;
  if (save.money < D.price) { toast('Not enough money.', 'bad'); return; }
  save.money -= D.price;
  garageOf(S.mapId).push(type);
  toast('Bought a ' + D.name + '. It is in this district\'s garage.', 'good');
  sfx('cash'); saveGame();
}
function buyGun(id) {
  var price = 0, i, wd = weaponDef(id);
  for (i = 0; i < GUN_SHOP.length; i++) if (GUN_SHOP[i].id === id) price = GUN_SHOP[i].price;
  if (save.weapons.owned.indexOf(id) >= 0) return;
  if (save.money < price) { toast('Not enough money.', 'bad'); return; }
  save.money -= price;
  save.weapons.owned.push(id);
  save.weapons.ammo[id] = weaponAmmoMax(id);
  save.weapons.weapon = id; S.player.weapon = id;
  toast('Bought the ' + wd.name + (wd.melee ? '. Equipped.' : ' with ' + weaponAmmoMax(id) + ' rounds. Equipped.'), 'good');
  sfx('cash'); saveGame();
}
function refillAmmo(id) {
  var wd = weaponStats(id), ammo = save.weapons.ammo[id] || 0, missing = wd.ammoMax - ammo;
  if (missing <= 0) { toast('Ammo is already full.', ''); return; }
  var cost = Math.ceil(missing * (AMMO_PRICE[id] || 1));
  if (save.money < cost) { toast('Not enough money.', 'bad'); return; }
  save.money -= cost; save.weapons.ammo[id] = weaponAmmoMax(id);
  toast('Refilled the ' + wd.name + ' for ' + fmtMoney(cost) + '.', 'good');
  sfx('cash'); saveGame();
}
function buyTint(tintId) {
  var id = save.weapons.weapon, t = null, i;
  for (i = 0; i < WEAPON_TINTS.length; i++) if (WEAPON_TINTS[i].id === tintId) t = WEAPON_TINTS[i];
  if (!t) return;
  var cust = weaponCustom(id);
  if (cust.tint === tintId) return;
  if (save.money < t.price) { toast('Not enough money for ' + t.name + '.', 'bad'); return; }
  save.money -= t.price; cust.tint = tintId;
  toast(weaponDef(id).name + ' camo: ' + t.name + '.', 'good'); sfx('cash'); saveGame();
}
function buyUpgrade(upId) {
  var id = save.weapons.weapon, u = null, i, cust = weaponCustom(id), lvl = cust.up[upId] || 0;
  for (i = 0; i < WEAPON_UPGRADES.length; i++) if (WEAPON_UPGRADES[i].id === upId) u = WEAPON_UPGRADES[i];
  if (!u || lvl >= u.max) return;
  var cost = Math.round(u.base * (lvl + 1) * (1 + (weaponDef(id).price || 1000) / 20000));
  if (save.money < cost) { toast('Not enough money.', 'bad'); return; }
  save.money -= cost; cust.up[upId] = lvl + 1;
  if (upId === 'mag' || upId === 'extmag') save.weapons.ammo[id] = weaponAmmoMax(id);
  toast(weaponDef(id).name + ' ' + u.name + ' level ' + (lvl + 1) + '.', 'good'); sfx('cash'); saveGame();
}
function buyArmor() {
  var P = S.player;
  if (P.armor >= 100) { toast('Armor is already full.', ''); return; }
  if (save.money < ARMOR_PRICE) { toast('Not enough money.', 'bad'); return; }
  save.money -= ARMOR_PRICE; P.armor = Math.min(100, P.armor + 50);
  toast('Body armor equipped.', 'good');
  sfx('cash'); saveGame();
}
function resetProfile() {
  var keepMaps = save.customMaps, keepSet = save.settings;
  save = newProfile();
  save.customMaps = keepMaps; save.settings = keepSet;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  loadMap(save.map);
  S.player.weapon = save.weapons.weapon;
  applyTouchSetting(); applyQualityToCanvas();
  saveGame();
  toast('Progress erased. A new story begins.', '');
}

/* ---------------- title ---------------- */
function showTitle() {
  var existing = loadSave(), armed = false, timer = null;
  if (existing) el.btnContinue.classList.remove('hidden'); else el.btnContinue.classList.add('hidden');
  el.btnContinue.onclick = function () {
    ensureAudio();
    var p = loadSave();
    if (!p) { toast('No save found.', 'bad'); return; }
    startGame(p);
  };
  el.btnNew.onclick = function () {
    ensureAudio();
    if (existing && !armed) {
      armed = true;
      el.btnNew.textContent = 'Tap again to erase progress';
      timer = setTimeout(function () { armed = false; el.btnNew.textContent = 'New Game'; }, 3500);
      return;
    }
    if (timer) clearTimeout(timer);
    save = freshProfile();
    saveGame();
    startGame(save);
  };
  el.title.classList.remove('hidden');
  el.hud.classList.add('hidden');
  el.touch.classList.add('hidden');
}

/* ---------------- boot & loop ---------------- */
function frame(ts) {
  requestAnimationFrame(frame);
  if (screen !== 'play' || !S) return;
  if (!lastT) lastT = ts;
  var dt = Math.min(0.05, Math.max(0.001, (ts - lastT) / 1000));
  lastT = ts;
  if (!paused && !menuOpen) updateGame(dt);
  ctx.setTransform(cv.width / viewW, 0, 0, cv.height / viewH, 0, 0);
  renderGame(ctx, S, viewW, viewH);
  updateHUD();
}

function boot() {
  cv = $('game'); ctx = cv.getContext('2d');
  el.oldNote = $('oldNote');
  el.mini = $('minimap'); el.miniCtx = el.mini.getContext('2d');
  el.hpFill = $('hpFill'); el.arFill = $('arFill'); el.money = $('money'); el.stars = $('stars');
  el.weaponTxt = $('weaponTxt'); el.clock = $('clock'); el.district = $('district'); el.weather = $('weather');
  el.objective = $('objective'); el.objName = $('objName'); el.objText = $('objText'); el.objTimer = $('objTimer');
  el.hud = $('hud'); el.toasts = $('toasts'); el.prompt = $('prompt'); el.btnPause = $('btnPause');
  el.touch = $('touch'); el.joyZone = $('joyZone'); el.joyBase = $('joyBase'); el.joyKnob = $('joyKnob');
  el.btnFire = $('btnFire'); el.btnUse = $('btnUse'); el.btnSprint = $('btnSprint'); el.btnBrake = $('btnBrake');
  el.btnWheel = $('btnWheel'); el.btnStreak = $('btnStreak'); el.btnHover = $('btnHover'); el.weaponWheel = $('weaponWheel');
  el.title = $('title'); el.btnContinue = $('btnContinue'); el.btnNew = $('btnNew');
  el.menu = $('menu'); el.menuTabs = $('menuTabs'); el.menuBody = $('menuBody'); el.menuResume = $('menuResume');

  bindInput();
  // resize is delayed a little: on Android the browser bar shows and hides, and that fires many small resize events
  var rsT = null, lastW = window.innerWidth, lastH = window.innerHeight;
  function onResize() {
    if (rsT) clearTimeout(rsT);
    rsT = setTimeout(function () {
      rsT = null;
      if (window.innerWidth === lastW && window.innerHeight === lastH) return;
      lastW = window.innerWidth; lastH = window.innerHeight;
      resize();
      if (screen === 'play') applyQualityToCanvas();
    }, 120);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', function () { setTimeout(onResize, 50); setTimeout(onResize, 450); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveGame(); });
  window.addEventListener('pagehide', saveGame);
  window.addEventListener('beforeunload', saveGame);

  checkOldBrowser();
  showTitle();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    try {
      var swp = navigator.serviceWorker.register('sw.js');
      if (swp && swp.then) swp.then(null, function () { /* offline cache is optional */ });
    } catch (e) { /* offline cache is optional */ }
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
