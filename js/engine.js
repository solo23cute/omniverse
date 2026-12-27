'use strict';
/* =========================================================
   OMNIVERSE engine: math, world builder, physics, renderer
   ========================================================= */

var TAU = Math.PI * 2;

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function dist(ax, ay, bx, by) { return Math.sqrt(dist2(ax, ay, bx, by)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function strSeed(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* rounded rect path (roundRect is not available on old Android browsers) */
function rr(ctx, x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  if (r < 0) r = 0;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/* ---------------- world builder ---------------- */

function buildBlockBuildings(W, c, rng) {
  var th = W.theme, m = 22;
  var ix = c.x + m, iy = c.y + m, iw = c.w - 2 * m, ih = c.h - 2 * m;
  var parts = [], r = rng(), g = 16;
  if (r < 0.38) {
    parts.push({ x: ix, y: iy, w: iw, h: ih });
  } else if (r < 0.68) {
    if (rng() < 0.5) parts.push({ x: ix, y: iy, w: (iw - g) / 2, h: ih }, { x: ix + (iw + g) / 2, y: iy, w: (iw - g) / 2, h: ih });
    else parts.push({ x: ix, y: iy, w: iw, h: (ih - g) / 2 }, { x: ix, y: iy + (ih + g) / 2, w: iw, h: (ih - g) / 2 });
  } else {
    var bw = (iw - g) / 2, bh = (ih - g) / 2;
    parts.push({ x: ix, y: iy, w: bw, h: bh }, { x: ix + bw + g, y: iy, w: bw, h: bh },
      { x: ix, y: iy + bh + g, w: bw, h: bh }, { x: ix + bw + g, y: iy + bh + g, w: bw, h: bh });
  }
  for (var k = 0; k < parts.length; k++) {
    var p = parts[k];
    var b = {
      x: p.x, y: p.y, w: p.w, h: p.h,
      color: th.bld[Math.floor(rng() * th.bld.length)],
      seed: Math.floor(rng() * 1000)
    };
    /* Solo, Dec 24 2026: EVERY building can be entered, walked
       through, and has people inside to interact with. */
    b.enterable = true;
    b.doorX = b.x + b.w / 2;
    b.doorY = b.y + b.h + 8;
    b.interiorType = (typeof buildingTypeFor === 'function') ? buildingTypeFor(b.seed, W.id) : 'home';
    b.interiorName = (typeof buildingNameFor === 'function') ? buildingNameFor(b.seed, b.interiorType, W.id) : 'San Aurelio Home';
    b.id = W.id + ':bld:' + c.i + ',' + c.j + ':' + k;
    c.items.push(b); W.blds.push(b);
    W.solids.push({ x: p.x, y: p.y, w: p.w, h: p.h });
  }
}

function buildWorld(mapDef) {
  var th = THEMES[mapDef.theme] || THEMES.solara;
  var n = CFG.n, B = CFG.block, HR = CFG.halfRoad, size = n * B;
  var rng = mulberry32(strSeed(String(mapDef.id) + '|' + String(mapDef.name)));
  var W = {
    def: mapDef, id: mapDef.id, name: mapDef.name, theme: th,
    themeId: THEMES[mapDef.theme] ? mapDef.theme : 'solara',
    n: n, B: B, HR: HR, size: size,
    cells: [], solids: [], blds: [], parkings: [], waters: []
  };
  for (var j = 0; j < n; j++) {
    for (var i = 0; i < n; i++) {
      var ch = (mapDef.rows[j] && mapDef.rows[j].charAt(i)) || 'b';
      if ('bpkwx'.indexOf(ch) < 0) ch = 'b';
      var c = { i: i, j: j, type: ch, x: i * B + HR, y: j * B + HR, w: B - 2 * HR, h: B - 2 * HR, items: [] };
      if (ch === 'b') {
        buildBlockBuildings(W, c, rng);
      } else if (ch === 'p') {
        var count = 5 + Math.floor(rng() * 5);
        for (var t = 0; t < count; t++) {
          c.items.push({
            x: c.x + 42 + rng() * (c.w - 84), y: c.y + 42 + rng() * (c.h - 84),
            r: 13 + rng() * 9, c: rng() < 0.5 ? th.tree : th.tree2
          });
        }
      } else if (ch === 'k') {
        W.parkings.push(c);
      } else if (ch === 'w') {
        c.water = true;
        W.waters.push(c);
        W.solids.push({ x: c.x + 4, y: c.y + 4, w: c.w - 8, h: c.h - 8, water: true });
      }
      W.cells.push(c);
    }
  }
  return W;
}

/* ---------------- collision helpers ---------------- */

function pushOutRect(e, r, rc) {
  var nx = clamp(e.x, rc.x, rc.x + rc.w), ny = clamp(e.y, rc.y, rc.y + rc.h);
  var dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return false;
  if (d2 < 0.0001) {
    var l = e.x - rc.x, rt = rc.x + rc.w - e.x, tp = e.y - rc.y, bt = rc.y + rc.h - e.y;
    var m = Math.min(l, rt, tp, bt);
    if (m === l) e.x = rc.x - r; else if (m === rt) e.x = rc.x + rc.w + r;
    else if (m === tp) e.y = rc.y - r; else e.y = rc.y + rc.h + r;
    return true;
  }
  var d = Math.sqrt(d2);
  e.x = nx + dx / d * r; e.y = ny + dy / d * r;
  return true;
}

function resolveCircle(e, r, W) {
  for (var i = 0; i < W.solids.length; i++) {
    var rc = W.solids[i];
    if (e.x < rc.x - r || e.x > rc.x + rc.w + r || e.y < rc.y - r || e.y > rc.y + rc.h + r) continue;
    pushOutRect(e, r, rc);
  }
  var lo = 8, hi = W.size - 8;
  if (e.x < lo) e.x = lo; else if (e.x > hi) e.x = hi;
  if (e.y < lo) e.y = lo; else if (e.y > hi) e.y = hi;
}

/* vehicle circle vs world; records crash speed for damage */
function collideCircleWorld(v, r, W) {
  var i, rc;
  for (i = 0; i < W.solids.length; i++) {
    rc = W.solids[i];
    if (v.x < rc.x - r || v.x > rc.x + rc.w + r || v.y < rc.y - r || v.y > rc.y + rc.h + r) continue;
    var nx = clamp(v.x, rc.x, rc.x + rc.w), ny = clamp(v.y, rc.y, rc.y + rc.h);
    var dx = v.x - nx, dy = v.y - ny, d2 = dx * dx + dy * dy;
    if (d2 >= r * r) continue;
    var d = Math.sqrt(d2);
    if (d < 0.001) {
      var l = v.x - rc.x, rt = rc.x + rc.w - v.x, tp = v.y - rc.y, bt = rc.y + rc.h - v.y;
      var m = Math.min(l, rt, tp, bt);
      if (m === l) { v.x = rc.x - r; if (v.vx > 0) v.vx = 0; }
      else if (m === rt) { v.x = rc.x + rc.w + r; if (v.vx < 0) v.vx = 0; }
      else if (m === tp) { v.y = rc.y - r; if (v.vy > 0) v.vy = 0; }
      else { v.y = rc.y + rc.h + r; if (v.vy < 0) v.vy = 0; }
      continue;
    }
    var pnx = dx / d, pny = dy / d, depth = r - d;
    v.x += pnx * depth; v.y += pny * depth;
    var vn = v.vx * pnx + v.vy * pny;
    if (vn < 0) {
      v.vx -= pnx * vn * 1.25; v.vy -= pny * vn * 1.25;
      if (-vn > 130) v.crash = Math.max(v.crash || 0, -vn);
    }
  }
  var lo = 6, hi = W.size - 6;
  if (v.x < lo) { v.x = lo; if (v.vx < 0) v.vx = -v.vx * 0.3; }
  else if (v.x > hi) { v.x = hi; if (v.vx > 0) v.vx = -v.vx * 0.3; }
  if (v.y < lo) { v.y = lo; if (v.vy < 0) v.vy = -v.vy * 0.3; }
  else if (v.y > hi) { v.y = hi; if (v.vy > 0) v.vy = -v.vy * 0.3; }
}

/* arcade car physics. thr: 1 forward, -1 brake/reverse. steer: -1..1. hb: handbrake */
function driveVehicle(v, dt, thr, steer, hb, W) {
  var D = v.def;
  var fx = Math.cos(v.angle), fy = Math.sin(v.angle), sx = -fy, sy = fx;
  var fwd = v.vx * fx + v.vy * fy;
  var lat = v.vx * sx + v.vy * sy;
  if (thr > 0) {
    fwd += D.accel * thr * dt * (1 - Math.max(0, fwd) / D.max);
  } else if (thr < 0) {
    if (fwd > 25) fwd += D.accel * 2.2 * dt * thr;
    else fwd += D.accel * 0.55 * dt * thr * (1 - Math.max(0, -fwd) / D.rev);
  }
  fwd *= Math.pow(thr !== 0 ? 0.9 : 0.5, dt);
  if (hb) fwd *= Math.pow(0.1, dt);
  lat *= Math.pow(hb ? 0.5 : 0.015, dt);
  var spdAbs = Math.abs(fwd);
  if (spdAbs > 4) {
    var rate = D.turn * (1 - 0.32 * Math.min(1, spdAbs / D.max));
    v.angle += steer * rate * dt * Math.min(1, spdAbs / 60) * (fwd < 0 ? -1 : 1);
  }
  fx = Math.cos(v.angle); fy = Math.sin(v.angle); sx = -fy; sy = fx;
  v.vx = fx * fwd + sx * lat; v.vy = fy * fwd + sy * lat;
  v.x += v.vx * dt; v.y += v.vy * dt;
  v.spd = fwd;
  if ((v.alt || 0) > 42) { /* flying: over buildings, no crash */
    v.x = clamp(v.x, 10, W.size - 10); v.y = clamp(v.y, 10, W.size - 10);
  } else collideCircleWorld(v, v.r, W);
  if (v.crash) {
    v.hp -= (v.crash - 120) * 0.045;
    v.crash = 0;
  }
}

/* ---------------- rendering ---------------- */

/* lighten (positive) or darken (negative) a #rrggbb colour */
function shade(hex, amt) {
  var h = String(hex || '#888888').replace('#', '');
  if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
  var n = parseInt(h, 16);
  if (isNaN(n)) return hex;
  var r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
}

/* walking person seen from above: feet, swinging arms, hair on the back of the head.
   A weapon is drawn in the hand only when the gun flag is on (the player shows a gun only while firing). */
function bodyScale(look) {
  if (!look) return { w: 1, h: 1 };
  return { slim: { w: 0.82, h: 1 }, average: { w: 1, h: 1 }, athletic: { w: 1.12, h: 1.05 },
    curvy: { w: 1.18, h: 0.98 }, big: { w: 1.32, h: 1.08 }, small: { w: 0.85, h: 0.85 } }[look.body] || { w: 1, h: 1 };
}
function drawPerson(ctx, x, y, angle, shirt, pants, skin, r, gun, hitT, walkT, moving, look) {
  var bs = bodyScale(look); r = r * bs.h;
  var sw = moving ? Math.sin(walkT || 0) : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath(); ctx.arc(x + 2.6, y + 3.6, r * 1.02, 0, TAU); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // feet
  ctx.fillStyle = look && look.shoes ? look.shoes : shade(pants, -30);
  rr(ctx, -r * 0.62 - sw * 4.2, -r * 0.74, r * 0.72, r * 0.46, r * 0.2); ctx.fill();
  rr(ctx, -r * 0.62 + sw * 4.2, r * 0.3, r * 0.72, r * 0.46, r * 0.2); ctx.fill();
  // torso with shoulders across
  ctx.fillStyle = pants; rr(ctx, -r * 0.5, -r * 0.86 * bs.w, r * 0.95, r * 1.72 * bs.w, r * 0.42); ctx.fill();
  ctx.fillStyle = shirt; rr(ctx, -r * 0.42, -r * 0.84 * bs.w, r * 1.02, r * 1.68 * bs.w, r * 0.42); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, -r * 0.2, -r * 0.7, r * 0.62, r * 0.5, r * 0.22); ctx.fill();
  // arms swing opposite to the feet
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.arc(r * 0.16 - sw * 3.4, -r * 1.0, r * 0.36, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.16 + sw * 3.4, r * 1.0, r * 0.36, 0, TAU); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(r * 0.36 - sw * 3.8, -r * 1.04, r * 0.26, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.36 + sw * 3.8, r * 1.04, r * 0.26, 0, TAU); ctx.fill();
  if (gun) {
    ctx.fillStyle = '#1d222b'; rr(ctx, r * 0.42 + sw * 3.8, r * 0.8, r * 1.5, r * 0.36, r * 0.14); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,170,0.85)'; ctx.fillRect(r * 1.86 + sw * 3.8, r * 0.88, 2.2, r * 0.2);
  }
  // head: hair at the back, face forward
  var hairC = look && look.hairColor ? look.hairColor : '#241c17';
  var hs = look ? look.hairStyle : 'short';
  if (hs !== 'bald') {
    ctx.fillStyle = hairC; ctx.beginPath(); ctx.arc(r * 0.1, 0, r * (hs === 'curly' ? 0.78 : 0.66), 0, TAU); ctx.fill();
    if (hs === 'long' || hs === 'dreads' || hs === 'braids') { rr(ctx, -r * 1.05, -r * 0.55, r * 0.75, r * 1.1, r * 0.3); ctx.fill(); }
    if (hs === 'ponytail') { ctx.beginPath(); ctx.arc(-r * 0.85, 0, r * 0.34, 0, TAU); ctx.fill(); }
    if (hs === 'mohawk' || hs === 'spikes') { rr(ctx, -r * 0.35, -r * 0.16, r * 0.95, r * 0.32, r * 0.14); ctx.fill(); }
    if (hs === 'dreads' || hs === 'braids') {
      ctx.strokeStyle = hairC; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
      for (var hi = -2; hi <= 2; hi++) { ctx.beginPath(); ctx.moveTo(-r * 0.3, hi * r * 0.24); ctx.lineTo(-r * 1.15, hi * r * 0.34); ctx.stroke(); }
    }
  }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(r * 0.26, 0, r * 0.52, 0, TAU); ctx.fill();
  if (look) {
    // eyes (front of head)
    ctx.fillStyle = look.eyes === 'glow' ? '#7ad7ff' : (look.eyeColor || '#222');
    var er = look.eyes === 'big' || look.eyes === 'alien' ? r * 0.13 : r * 0.09;
    ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.2, er, 0, TAU); ctx.arc(r * 0.58, r * 0.2, er, 0, TAU); ctx.fill();
    // species traits
    ctx.strokeStyle = skin; ctx.fillStyle = skin; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
    if (look.trait === 'antenna' || look.species === 'alien') {
      ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.4); ctx.lineTo(r * 0.05, -r * 1.05); ctx.moveTo(r * 0.2, r * 0.4); ctx.lineTo(r * 0.05, r * 1.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.05, -r * 1.08, r * 0.16, 0, TAU); ctx.arc(r * 0.05, r * 1.08, r * 0.16, 0, TAU); ctx.fill();
    }
    if (look.trait === 'horns') { ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(r * 0.05, -r * 0.62, r * 0.2, 0, TAU); ctx.arc(r * 0.05, r * 0.62, r * 0.2, 0, TAU); ctx.fill(); }
    if (look.trait === 'ears') { ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.85, r * 0.42, r * 0.15, -0.5, 0, TAU); ctx.ellipse(r * 0.05, r * 0.85, r * 0.42, r * 0.15, 0.5, 0, TAU); ctx.fill(); }
    if (look.trait === 'tail') { ctx.strokeStyle = skin; ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.quadraticCurveTo(-r * 1.7, r * 0.5, -r * 1.9, -r * 0.2); ctx.stroke(); }
    if (look.trait === 'wings') { ctx.fillStyle = 'rgba(200,230,255,0.75)'; ctx.beginPath(); ctx.ellipse(-r * 0.55, -r * 1.05, r * 0.75, r * 0.32, -0.6, 0, TAU); ctx.ellipse(-r * 0.55, r * 1.05, r * 0.75, r * 0.32, 0.6, 0, TAU); ctx.fill(); }
    if (look.trait === 'fins') { ctx.fillStyle = 'rgba(122,215,255,0.8)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.95, r * 0.5, r * 0.2, -0.5, 0, TAU); ctx.ellipse(-r * 0.4, r * 0.95, r * 0.5, r * 0.2, 0.5, 0, TAU); ctx.fill(); }
    if (look.trait === 'spots') { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.45, r * 0.16, 0, TAU); ctx.arc(r * 0.25, r * 0.5, r * 0.13, 0, TAU); ctx.fill(); }
    // accessories
    var ac = look.accessoryColor || '#111';
    if (look.accessory === 'glasses' || look.accessory === 'shades') {
      ctx.strokeStyle = ac; ctx.lineWidth = r * 0.09;
      ctx.strokeRect(r * 0.42, -r * 0.36, r * 0.3, r * 0.3); ctx.strokeRect(r * 0.42, r * 0.06, r * 0.3, r * 0.3);
      if (look.accessory === 'shades') { ctx.fillStyle = ac; ctx.fillRect(r * 0.42, -r * 0.36, r * 0.3, r * 0.72); }
    }
    if (look.accessory === 'cap' || look.accessory === 'hat') {
      ctx.fillStyle = ac; ctx.beginPath(); ctx.arc(r * 0.18, 0, r * (look.accessory === 'hat' ? 0.78 : 0.62), 0, TAU); ctx.fill();
      ctx.fillRect(r * 0.55, -r * 0.3, r * 0.45, r * 0.6);
    }
    if (look.accessory === 'chain') { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(r * 0.32, 0, r * 0.42, -1.1, 1.1); ctx.stroke(); }
    if (look.accessory === 'mask') { ctx.fillStyle = ac; rr(ctx, r * 0.34, -r * 0.42, r * 0.42, r * 0.84, r * 0.18); ctx.fill(); }
    if (look.accessory === 'headphones') { ctx.strokeStyle = ac; ctx.lineWidth = r * 0.18; ctx.beginPath(); ctx.arc(r * 0.18, 0, r * 0.66, -1.4, 1.4); ctx.stroke(); }
    if (look.accessory === 'earrings') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(r * 0.2, -r * 0.58, r * 0.1, 0, TAU); ctx.arc(r * 0.2, r * 0.58, r * 0.1, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  if (hitT > 0) {
    ctx.fillStyle = 'rgba(255,70,60,' + Math.min(0.55, hitT * 1.6).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.fill();
  }
}

function drawVehicleHp(ctx, v) {
  var D = v.def;
  if (v.hp < v.maxhp * 0.85 && v.maxhp > 0) {
    var bw = Math.max(26, D.w * 0.7);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(v.x - bw / 2, v.y - D.h - 10, bw, 4);
    ctx.fillStyle = v.hp > v.maxhp * 0.35 ? '#ffd23f' : '#ff5a5a';
    ctx.fillRect(v.x - bw / 2, v.y - D.h - 10, bw * Math.max(0, v.hp / v.maxhp), 4);
  }
}

/* detailed top-down car: painted body with light and shade, glasshouse, roof, wheels, lights, mirrors */
function drawPet(ctx, pet, t) {
  if (!pet || !pet.pet) return;
  var def = (typeof petType === 'function') ? petType(pet.pet.type) : null;
  var r = def ? def.size : 12, bob = def && def.fly ? Math.sin(t * 4 + pet.x * 0.01) * 4 : (def && def.hop ? Math.abs(Math.sin(t * 7)) * 5 : 0);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(pet.x + 2, pet.y + r * 0.8, r, r * 0.45, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(pet.x, pet.y - bob); ctx.rotate(pet.angle || 0);
  ctx.fillStyle = pet.pet.color;
  if (def && def.puffle) {
    /* Puffles use their own soft round silhouette and source palette. */
    ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, TAU); ctx.fill();
    for (var tuft = 0; tuft < 8; tuft++) {
      var ta = tuft * TAU / 8;
      ctx.beginPath(); ctx.arc(Math.cos(ta) * r * 0.78, Math.sin(ta) * r * 0.78, r * 0.30, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = def.lightColor || pet.pet.accent; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.35, r * 0.34, r * 0.18, -0.55, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = def.accentColor || pet.pet.accent; ctx.beginPath(); ctx.arc(r * 0.12, r * 0.48, r * 0.18, 0, TAU); ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.85, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = pet.pet.accent; ctx.beginPath(); ctx.arc(r * 0.95, 0, r * 0.62, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#14181f'; ctx.beginPath(); ctx.arc(r * 1.15, -r * 0.22, 2, 0, TAU); ctx.arc(r * 1.15, r * 0.22, 2, 0, TAU); ctx.fill();
  ctx.strokeStyle = pet.pet.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 1.05, 0); ctx.quadraticCurveTo(-r * 1.7, -r * 0.7, -r * 1.5, -r * 1.2); ctx.stroke();
  if (def && def.fly) { ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-2, -r * 1.05, r * 0.9, r * 0.38, -0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, r * 1.05, r * 0.9, r * 0.38, 0.5, 0, TAU); ctx.fill(); }
  var acc = pet.pet.accessory;
  if (acc === 'bow') { ctx.fillStyle = '#ff5aa8'; ctx.beginPath(); ctx.arc(r * 0.8, -r * 0.65, 4, 0, TAU); ctx.arc(r * 1.05, -r * 0.65, 4, 0, TAU); ctx.fill(); }
  else if (acc === 'crown') { ctx.fillStyle = '#ffd23f'; ctx.fillRect(r * 0.65, -r * 0.95, r * 0.6, 5); }
  else if (acc === 'cape') { ctx.fillStyle = '#c92f2f'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.7); ctx.lineTo(-r * 1.8, 0); ctx.lineTo(-r * 0.4, r * 0.7); ctx.closePath(); ctx.fill(); }
  else if (acc === 'glasses') { ctx.strokeStyle = '#14181f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r * 1.12, -r * 0.24, 4, 0, TAU); ctx.arc(r * 1.12, r * 0.24, 4, 0, TAU); ctx.stroke(); }
  else if (acc === 'hat') { ctx.fillStyle = '#3a8aff'; ctx.fillRect(r * 0.55, -r * 0.8, r * 0.8, 5); }
  else if (acc === 'collar') { ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r * 0.72, 0, r * 0.55, -1.1, 1.1); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = '700 10px Segoe UI, Roboto, Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(pet.pet.name, pet.x, pet.y - r - 8 - bob);
}
function drawVehicle(ctx, v, t, lod) {
  var D = v.def, w = D.w, h = D.h, bike = D === VEHICLES.bike, truck = D === VEHICLES.truck, hd = lod !== false;
  ctx.save();
  ctx.translate(v.x, v.y);
  var alt = v.alt || 0;
  if (alt > 2) { ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0.08, 0.3 - alt * 0.0012) + ')';
    ctx.beginPath(); ctx.ellipse(alt * 0.22, alt * 0.3, w * 0.62, h * 0.62, v.angle, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(95,242,255,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.72, h * 0.95, v.angle, 0, TAU); ctx.stroke();
    var sc = 1 + alt * 0.0016; ctx.scale(sc, sc); }
  ctx.rotate(v.angle);
  // drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  rr(ctx, -w / 2 + 2.5, -h / 2 + 3.5, w, h, Math.min(9, h / 2.4)); ctx.fill();
  if (v.dead) {
    ctx.fillStyle = '#26272b'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, -w * 0.28, -h * 0.26, w * 0.56, h * 0.52, 4); ctx.fill();
    ctx.restore(); drawVehicleHp(ctx, v); return;
  }
  var light = shade(v.color, 36), dk = shade(v.color, -42);
  if (bike) {
    ctx.fillStyle = '#101114'; rr(ctx, -w / 2, -2.6, 11, 5.2, 2.5); ctx.fill(); rr(ctx, w / 2 - 11, -2.6, 11, 5.2, 2.5); ctx.fill();
    var bg = ctx.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, dk); bg.addColorStop(0.45, light); bg.addColorStop(1, dk);
    ctx.fillStyle = bg; rr(ctx, -w * 0.36, -h * 0.4, w * 0.72, h * 0.8, 4); ctx.fill();
    ctx.fillStyle = '#1a1d24'; rr(ctx, -3, -3.5, 11, 7, 2.5); ctx.fill();
    ctx.fillStyle = 'rgba(160,205,240,0.7)'; ctx.beginPath(); ctx.arc(w * 0.3, 0, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff6c2'; ctx.beginPath(); ctx.arc(w / 2 - 2, 0, 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e04040'; rr(ctx, -w / 2, -2, 3, 4, 1.5); ctx.fill();
    ctx.restore(); drawVehicleHp(ctx, v); return;
  }
  // wheels
  ctx.fillStyle = '#111318';
  var ww = truck ? 12 : 9, wh = 4.6, wx = w * 0.28, wy = h / 2 - 0.5;
  rr(ctx, -wx - ww / 2, -wy - wh / 2, ww, wh, 2); ctx.fill(); rr(ctx, wx - ww / 2, -wy - wh / 2, ww, wh, 2); ctx.fill();
  rr(ctx, -wx - ww / 2, wy - wh / 2, ww, wh, 2); ctx.fill(); rr(ctx, wx - ww / 2, wy - wh / 2, ww, wh, 2); ctx.fill();
  // painted body
  var g = null;
  if (hd) {
    g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, dk); g.addColorStop(0.18, light); g.addColorStop(0.52, v.color); g.addColorStop(0.86, shade(v.color, -16)); g.addColorStop(1, dk);
  }
  rr(ctx, -w / 2, -h / 2, w, h, Math.min(9, h * 0.32)); ctx.fillStyle = g || v.color; ctx.fill();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.stroke();
  if (truck) {
    ctx.fillStyle = shade(v.color, 14); rr(ctx, w * 0.1, -h / 2 + 2, w * 0.38, h - 4, 4); ctx.fill();
    ctx.fillStyle = 'rgba(10,16,26,0.75)'; rr(ctx, w * 0.27, -h / 2 + 5, 5.5, h - 10, 2); ctx.fill();
    ctx.fillStyle = 'rgba(10,16,26,0.5)'; rr(ctx, w * 0.12, -h / 2 + 5, 3, h - 10, 1.5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.24)'; ctx.lineWidth = 1; ctx.strokeRect(-w * 0.47, -h / 2 + 4, w * 0.55, h - 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-w * 0.46, -h / 2 + 5, w * 0.53, 2);
  } else {
    // glasshouse with roof and windows
    var gx0 = -w * 0.24, gw = w * 0.5;
    ctx.fillStyle = 'rgba(10,16,26,0.8)'; rr(ctx, gx0, -h / 2 + 3.2, gw, h - 6.4, 4.5); ctx.fill();
    var gl = ctx.createLinearGradient(gx0, 0, gx0 + gw, 0);
    gl.addColorStop(0, 'rgba(120,170,220,0.18)'); gl.addColorStop(0.42, 'rgba(200,230,255,0.6)'); gl.addColorStop(0.56, 'rgba(190,225,255,0.22)'); gl.addColorStop(1, 'rgba(120,170,220,0.10)');
    ctx.fillStyle = gl;
    rr(ctx, gx0 + gw * 0.62, -h / 2 + 4.4, gw * 0.3, h - 8.8, 3); ctx.fill();
    rr(ctx, gx0 + gw * 0.06, -h / 2 + 4.4, gw * 0.2, h - 8.8, 3); ctx.fill();
    ctx.fillStyle = shade(v.color, 10); rr(ctx, gx0 + gw * 0.28, -h / 2 + 5, gw * 0.33, h - 10, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(gx0 + gw * 0.31, -h / 2 + 6, gw * 0.27, 1.8);
    // hood creases
    ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(w * 0.27, -h * 0.22); ctx.lineTo(w * 0.45, -h * 0.16); ctx.moveTo(w * 0.27, h * 0.22); ctx.lineTo(w * 0.45, h * 0.16); ctx.stroke();
  }
  // mirrors
  ctx.fillStyle = dk; rr(ctx, w * 0.2, -h / 2 - 2.2, 4.6, 2.8, 1.2); ctx.fill(); rr(ctx, w * 0.2, h / 2 - 0.6, 4.6, 2.8, 1.2); ctx.fill();
  // headlights and tail lights
  ctx.fillStyle = '#fff6c2'; rr(ctx, w / 2 - 3.6, -h / 2 + 2.6, 3.2, 5, 1.4); ctx.fill(); rr(ctx, w / 2 - 3.6, h / 2 - 7.6, 3.2, 5, 1.4); ctx.fill();
  ctx.fillStyle = v.brake ? '#ff5a4a' : '#d63a3a'; rr(ctx, -w / 2 + 0.6, -h / 2 + 2.6, 2.6, 5, 1.2); ctx.fill(); rr(ctx, -w / 2 + 0.6, h / 2 - 7.6, 2.6, 5, 1.2); ctx.fill();
  // racing stripes on fast cars
  if (D === VEHICLES.sports || D === VEHICLES.muscle) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-w / 2 + 5, -2.2, w * 0.2, 4.4); ctx.fillRect(w * 0.12, -2.2, w * 0.36, 4.4);
  }
  if (v.cop) {
    var ph = Math.floor(t * 9) % 2;
    ctx.fillStyle = '#1b2c55'; rr(ctx, -2, -h / 2 + 1, 5, h - 2, 2); ctx.fill();
    ctx.fillStyle = ph ? '#ff3b3b' : '#2a5bff'; rr(ctx, -6.5, -h * 0.22, 5, h * 0.44, 1.8); ctx.fill();
    ctx.fillStyle = ph ? '#2a5bff' : '#ff3b3b'; rr(ctx, 1, -h * 0.22, 5, h * 0.44, 1.8); ctx.fill();
    ctx.fillStyle = ph ? 'rgba(255,59,59,0.25)' : 'rgba(42,91,255,0.25)';
    ctx.beginPath(); ctx.arc(0, 0, w * 0.66, 0, TAU); ctx.fill();
  }
  ctx.restore();
  drawVehicleHp(ctx, v);
}

function drawRoads(ctx, S, W, x0, y0, x1, y1) {
  var B = W.B, HR = W.HR, size = W.size, n = W.n, th = W.theme, k, xa, xb, y;
  ctx.fillStyle = th.road;
  for (k = 0; k <= n; k++) {
    y = k * B;
    if (y + HR >= y0 && y - HR <= y1) ctx.fillRect(-180, y - HR, size + 360, HR * 2);
    xa = k * B;
    if (xa + HR >= x0 && xa - HR <= x1) ctx.fillRect(xa - HR, -180, HR * 2, size + 360);
  }
  ctx.fillStyle = th.line;
  for (k = 0; k <= n; k++) {
    y = k * B;
    if (y + HR >= y0 && y - HR <= y1) {
      xa = Math.max(0, Math.floor((x0 - 40) / 70) * 70);
      xb = Math.min(size, x1);
      for (; xa < xb; xa += 70) {
        if (Math.abs(xa - Math.round(xa / B) * B) > HR + 16) ctx.fillRect(xa, y - 1.5, 34, 3);
      }
    }
    xa = k * B;
    if (xa + HR >= x0 && xa - HR <= x1) {
      var ya = Math.max(0, Math.floor((y0 - 40) / 70) * 70);
      var yb = Math.min(size, y1);
      for (; ya < yb; ya += 70) {
        if (Math.abs(ya - Math.round(ya / B) * B) > HR + 16) ctx.fillRect(xa - 1.5, ya, 3, 34);
      }
    }
  }
  // zebra crossings around each junction
  ctx.fillStyle = 'rgba(235,240,248,0.5)';
  var ia = clamp(Math.floor(x0 / B), 0, n), ib = clamp(Math.ceil(x1 / B), 0, n), ja = clamp(Math.floor(y0 / B), 0, n), jb = clamp(Math.ceil(y1 / B), 0, n), ii, jj, jx, jy, q, off;
  for (jj = ja; jj <= jb; jj++) for (ii = ia; ii <= ib; ii++) {
    jx = ii * B; jy = jj * B;
    if (jx < -200 || jy < -200 || jx > size + 200 || jy > size + 200) continue;
    for (q = 0; q < 5; q++) {
      off = -36 + q * 15;
      ctx.fillRect(jx - HR - 22, jy + off, 16, 8); ctx.fillRect(jx + HR + 6, jy + off, 16, 8);
      ctx.fillRect(jx + off, jy - HR - 22, 8, 16); ctx.fillRect(jx + off, jy + HR + 6, 8, 16);
    }
  }
}

function drawCells(ctx, S, W, x0, y0, x1, y1) {
  var B = W.B, HR = W.HR, n = W.n, th = W.theme, dark = S.dark, t = S.time;
  var i0 = clamp(Math.floor((x0 - HR) / B), 0, n - 1), i1 = clamp(Math.floor((x1 - HR) / B), 0, n - 1);
  var j0 = clamp(Math.floor((y0 - HR) / B), 0, n - 1), j1 = clamp(Math.floor((y1 - HR) / B), 0, n - 1);
  var i, j, c, k;
  for (j = j0; j <= j1; j++) {
    for (i = i0; i <= i1; i++) {
      c = W.cells[j * n + i];
      // sidewalk base
      ctx.fillStyle = th.sidewalk;
      rr(ctx, c.x, c.y, c.w, c.h, 14); ctx.fill();
      if (c.type === 'p') {
        ctx.fillStyle = th.park; rr(ctx, c.x + 10, c.y + 10, c.w - 20, c.h - 20, 20); ctx.fill();
        ctx.fillStyle = th.park2; ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + c.h / 2, 34, 0, TAU); ctx.fill();
        for (k = 0; k < c.items.length; k++) {
          var tr = c.items[k];
          ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(tr.x + 4, tr.y + 5, tr.r, 0, TAU); ctx.fill();
          ctx.fillStyle = tr.c; ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.arc(tr.x - tr.r * 0.28, tr.y - tr.r * 0.28, tr.r * 0.45, 0, TAU); ctx.fill();
        }
      } else if (c.type === 'k') {
        ctx.fillStyle = th.parking; rr(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, 8); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        for (k = 30; k < c.w - 30; k += 54) {
          ctx.fillRect(c.x + k, c.y + 16, 2, 34);
          ctx.fillRect(c.x + k, c.y + c.h - 50, 2, 34);
        }
      } else if (c.type === 'w') {
        ctx.fillStyle = th.sidewalk; rr(ctx, c.x, c.y, c.w, c.h, 14); ctx.fill();
        ctx.fillStyle = th.water; rr(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, 18); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = th.water2;
        for (k = 0; k < 5; k++) {
          var wx = c.x + 26 + ((k * 83 + t * 16) % (c.w - 110));
          var wy = c.y + 40 + k * ((c.h - 80) / 4);
          ctx.fillRect(wx, wy, 46, 3);
        }
      } else if (c.type === 'x') {
        ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, 10); ctx.fill();
        ctx.fillStyle = th.water2; ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + c.h / 2, 40, 0, TAU); ctx.fill();
        ctx.fillStyle = th.sidewalk; ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + c.h / 2, 12, 0, TAU); ctx.fill();
      }
    }
  }
  void dark;
}

/* roofs with windows (lit at night), parapet line, rooftop unit, shop awning and door on the street side */
function drawBuildings(ctx, S, W, x0, y0, x1, y1) {
  var th = W.theme, dark = S.dark, i, k, c;
  for (i = 0; i < W.blds.length; i++) {
    var b = W.blds[i];
    if (b.x > x1 + 14 || b.x + b.w < x0 - 14 || b.y > y1 + 14 || b.y + b.h < y0 - 14) continue;
    // soft shadow (skipped on LOW detail)
    var hd = S.lod !== 0;
    if (hd) { ctx.fillStyle = 'rgba(0,0,0,0.15)'; rr(ctx, b.x + 5, b.y + 7, b.w + 3, b.h + 3, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.24)'; rr(ctx, b.x + 2, b.y + 3, b.w, b.h, 4); ctx.fill();
    // roof
    ctx.fillStyle = b.color; rr(ctx, b.x, b.y, b.w, b.h, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, 3); ctx.fillRect(b.x + 2, b.y + 2, 3, b.h - 4);
    ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fillRect(b.x + 2, b.y + b.h - 5, b.w - 4, 4); ctx.fillRect(b.x + b.w - 5, b.y + 2, 4, b.h - 4);
    ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 1; ctx.strokeRect(b.x + 6.5, b.y + 6.5, b.w - 13, b.h - 13);
    var isBig = b.w > 120 && b.h > 120;
    var cols = Math.max(1, Math.floor((b.w - 22) / 26)), rows = Math.max(1, Math.floor((b.h - 22) / 24));
    var ww2 = Math.min(16, (b.w - 22) / cols - 6), wh2 = Math.min(11, (b.h - 22) / rows - 9);
    var gx = b.x + (b.w - cols * (ww2 + 8) + 8) / 2, gy = b.y + (b.h - rows * (wh2 + 10) + 10) / 2, hsh, lit;
    for (k = 0; k < rows; k++) for (c = 0; c < cols; c++) {
      var bx = gx + c * (ww2 + 8), by = gy + k * (wh2 + 10);
      hsh = (b.seed * 13 + k * 37 + c * 71) % 11;
      lit = dark > 0.3 && hsh < 4;
      ctx.fillStyle = lit ? (hsh % 2 ? th.win : '#ffd88a') : (dark > 0.3 ? 'rgba(12,16,28,0.55)' : 'rgba(18,26,40,0.42)');
      rr(ctx, bx, by, ww2, wh2, 2); ctx.fill();
      if (!hd) continue;
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(bx + 1.5, by + 1.5, ww2 - 3, 1.6);
      if (lit) { ctx.fillStyle = 'rgba(255,220,140,0.10)'; ctx.fillRect(bx - 3, by - 3, ww2 + 6, wh2 + 6); }
    }
    // rooftop unit on large roofs
    if (isBig && hd) {
      var ux = b.x + b.w / 2 - 26, uy = b.y + b.h / 2 - 20;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, ux + 3, uy + 4, 52, 40, 5); ctx.fill();
      ctx.fillStyle = shade(b.color, -24); rr(ctx, ux, uy, 52, 40, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(ux + 4, uy + 4, 44, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      for (k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(ux + 12 + k * 14, uy + 24, 4.5, 0, TAU); ctx.fill(); }
    }
    // A visible doorway marks buildings that can be entered.
    if (b.enterable) {
      var doorX = b.x + b.w / 2, doorY = b.y + b.h - 16;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      rr(ctx, doorX - 15, doorY - 2, 30, 19, 3); ctx.fill();
      ctx.fillStyle = '#263448';
      rr(ctx, doorX - 11, doorY, 22, 16, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,226,160,0.8)';
      ctx.fillRect(doorX - 7, doorY + 3, 14, 2);
      ctx.fillStyle = '#d5b46a';
      ctx.beginPath(); ctx.arc(doorX + 6, doorY + 10, 1.5, 0, TAU); ctx.fill();
      if (hd) {
        ctx.fillStyle = 'rgba(255,220,150,0.12)';
        ctx.beginPath(); ctx.arc(doorX, doorY + 13, 22, 0, TAU); ctx.fill();
      }
    }
    // shop front: awning and door
    if (b.seed % 3 === 0 && b.h > 90) {
      var aw = Math.min(b.w - 24, 90), ax = b.x + (b.w - aw) / 2, ay = b.y + b.h - 13;
      ctx.fillStyle = shade(th.win, -30); rr(ctx, ax, ay, aw, 11, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (k = 0; k < aw - 8; k += 12) ctx.fillRect(ax + 4 + k, ay + 2, 5, 7);
      ctx.fillStyle = 'rgba(8,10,16,0.75)'; rr(ctx, b.x + b.w / 2 - 12, b.y + b.h - 15, 24, 15, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,150,0.55)'; ctx.fillRect(b.x + b.w / 2 - 8, b.y + b.h - 11, 16, 5);
    }
  }
}

function drawPickups(ctx, S) {
  var i, p;
  for (i = 0; i < S.pickups.length; i++) {
    p = S.pickups[i];
    var bob = Math.sin(S.time * 5 + i) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(p.x + 2, p.y + 6, 8, 0, TAU); ctx.fill();
    if (p.type === 'cash') {
      ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(p.x, p.y + bob, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0b3b22'; ctx.fillRect(p.x - 1.5, p.y + bob - 4.5, 3, 9);
    } else if (p.type === 'health') {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y + bob, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e23b3b'; ctx.fillRect(p.x - 4.5, p.y + bob - 1.5, 9, 3); ctx.fillRect(p.x - 1.5, p.y + bob - 4.5, 3, 9);
    } else {
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(p.x, p.y + bob, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a2c05'; ctx.fillRect(p.x - 4, p.y + bob - 1.5, 8, 3);
    }
  }
}

function drawCreature(ctx, e) {
  var kind = e.creature, big = kind === 'dino_big' ? 1.7 : 1, t = e.walk || 0;
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(e.x + 3, e.y + 8 * big, 20 * big, 9 * big, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle || 0); ctx.scale(big, big);
  var body = kind === 'god' ? '#b8860b' : kind === 'goddess' ? '#b07aff' : kind === 'werewolf' ? '#5a4632' : kind === 'griffin' ? '#c9a86a' : '#5e8a4a';
  if (kind === 'god' || kind === 'goddess' || kind === 'griffin' || kind === 'myth_beast') {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.ellipse(-4, -20, 18, 7, -0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-4, 20, 18, 7, 0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = kind === 'goddess' ? '#ff8ad7' : '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(14, 0, 9, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 20, 12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = body; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-34, Math.sin(t) * 6, -44, -4); ctx.stroke();
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(20, 0, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = '#14181f'; ctx.beginPath(); ctx.arc(24, -4, 2.2, 0, TAU); ctx.arc(24, 4, 2.2, 0, TAU); ctx.fill();
  if (kind === 'dino' || kind === 'dino_big' || kind === 'myth_beast') { ctx.fillStyle = '#e8dcc0';
    for (var si = -2; si <= 2; si++) { ctx.beginPath(); ctx.moveTo(si * 7 - 3, -4); ctx.lineTo(si * 7, -13); ctx.lineTo(si * 7 + 3, -4); ctx.fill(); } }
  if (kind === 'werewolf') { ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(18, -17); ctx.lineTo(22, -8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14, 8); ctx.lineTo(18, 17); ctx.lineTo(22, 8); ctx.fill(); }
  ctx.restore();
}
function drawEntities(ctx, S) {
  var i, e, P = S.player, t = S.time;
  // peds
  for (i = 0; i < S.peds.length; i++) {
    e = S.peds[i];
    if (e.dead) {
      ctx.globalAlpha = Math.max(0, 1 - e.deadT * 1.6);
      ctx.fillStyle = '#5a2c2c'; ctx.beginPath(); ctx.arc(e.x, e.y, 9, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; continue;
    }
    if (e.creature) drawCreature(ctx, e);
    else drawPerson(ctx, e.x, e.y, e.angle, e.shirt, e.pants, e.skin, 8.5, false, 0, e.walk || 0, !!e.moving, e.look);
    if (e.name) { ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; var tw = ctx.measureText(e.name).width + 10;
      ctx.fillRect(e.x - tw / 2, e.y - 34, tw, 15); ctx.fillStyle = '#ffe9a8'; ctx.fillText(e.name, e.x, e.y - 23); }
  }
  // vehicles
  for (i = 0; i < S.vehicles.length; i++) drawVehicle(ctx, S.vehicles[i], t, S.lod !== 0);
  // enemies
  for (i = 0; i < S.enemies.length; i++) {
    e = S.enemies[i];
    if (e.dead) {
      ctx.globalAlpha = Math.max(0, 1 - e.deadT * 1.6);
      ctx.fillStyle = e.kind === 'cop' ? '#2f4a7d' : '#6b2c2c'; ctx.beginPath(); ctx.arc(e.x, e.y, 10, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; continue;
    }
    drawPerson(ctx, e.x, e.y, e.angle, e.shirt, e.pants, e.skin, 10, e.gun !== 'fists', e.hitT, e.walk || 0, false);
    if (e.hp < e.maxhp) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(e.x - 15, e.y - 24, 30, 4);
      ctx.fillStyle = e.kind === 'cop' ? '#6fa8ff' : '#ff6a6a';
      ctx.fillRect(e.x - 15, e.y - 24, 30 * Math.max(0, e.hp / e.maxhp), 4);
    }
  }
  // player on foot
  if (!P.veh) {
    if (P.invisT > 0) ctx.globalAlpha = 0.35;
    if (P.flying) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(P.x + 6, P.y + 16, 16, 7, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(200,230,255,0.8)'; ctx.beginPath(); ctx.ellipse(P.x - 6, P.y - 16, 18, 7, -0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(P.x - 6, P.y + 16, 18, 7, 0.6, 0, TAU); ctx.fill(); }
    if (P.transformed) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(P.x, P.y, 17, 0, TAU); ctx.stroke(); }
    drawPerson(ctx, P.x, P.y, P.angle, P.outfit.shirt, P.outfit.pants, P.outfit.skin, P.transformed ? 12 : 10.5, P.weapon !== 'fists' && (P.aimT || 0) > 0, 0, P.walk || 0, !!P.moving, P.look);
    ctx.globalAlpha = 1;
  }
}

function drawBullets(ctx, S) {
  var i, b;
  ctx.lineCap = 'round';
  for (i = 0; i < S.bullets.length; i++) {
    b = S.bullets[i];
    ctx.strokeStyle = b.color; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
}

function drawParticles(ctx, S) {
  var i, p;
  for (i = 0; i < S.particles.length; i++) {
    p = S.particles[i];
    var a = Math.max(0, p.life / p.maxlife);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

var MARK_COLORS = { mission: '#ffd23f', contact: '#4fd2ff', safe: '#56d97a', spray: '#b56bff', biz: '#ff9f43', venue: '#2fd6b0', portal: '#ff5fd2' };

function drawMarkers(ctx, S) {
  var i, m, P = S.player, pulse = 0.5 + 0.5 * Math.sin(S.time * 4);
  for (i = 0; i < S.markers.length; i++) {
    m = S.markers[i];
    var col = m.color || MARK_COLORS[m.kind] || '#ffffff';
    var r = m.r || 56;
    ctx.globalAlpha = 0.18 + 0.06 * pulse;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, TAU); ctx.fill();
    if (m.progress > 0) {
      ctx.globalAlpha = 0.38; ctx.beginPath(); ctx.moveTo(m.x, m.y);
      ctx.arc(m.x, m.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, m.progress)); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = col; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
    if (m.label) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(m.x, m.y - r - 20, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0c1018';
      ctx.font = '800 13px Segoe UI, Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(m.label, m.x, m.y - r - 19);
    }
    void P;
  }
  // aim reticle
  if (S.aimTarget && !S.aimTarget.dead) {
    var a = S.aimTarget, R = 17 + pulse * 3;
    ctx.strokeStyle = 'rgba(255,90,90,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(a.x, a.y, R, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a.x - R - 5, a.y); ctx.lineTo(a.x - R + 3, a.y);
    ctx.moveTo(a.x + R - 3, a.y); ctx.lineTo(a.x + R + 5, a.y);
    ctx.moveTo(a.x, a.y - R - 5); ctx.lineTo(a.x, a.y - R + 3);
    ctx.moveTo(a.x, a.y + R - 3); ctx.lineTo(a.x, a.y + R + 5); ctx.stroke();
  }
}

/* seven weathers: clear, overcast, rain, storm, fog, snow, heat (manifest F050) */
function drawWeather(ctx, S, x0, y0, x1, y1) {
  var w = S.weather, t = S.time, vw = x1 - x0, vh = y1 - y0, i, x, y, n;
  if (!w || w === 'clear') return;
  if (w === 'overcast') { ctx.fillStyle = 'rgba(120,130,150,0.16)'; ctx.fillRect(x0, y0, vw, vh); return; }
  if (w === 'fog') { ctx.fillStyle = 'rgba(205,212,222,0.30)'; ctx.fillRect(x0, y0, vw, vh); return; }
  if (w === 'heat') {
    ctx.fillStyle = 'rgba(255,150,60,0.10)'; ctx.fillRect(x0, y0, vw, vh);
    ctx.fillStyle = 'rgba(255,220,150,0.08)';
    for (i = 0; i < 6; i++) ctx.fillRect(x0, y0 + ((i * 97 + t * 30) % vh), vw, 2);
    return;
  }
  if (w === 'snow') {
    ctx.fillStyle = 'rgba(232,240,250,0.08)'; ctx.fillRect(x0, y0, vw, vh);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (i = 0; i < 46; i++) {
      x = x0 + ((i * 173.3 + t * (18 + (i % 5) * 4) + Math.sin(t + i) * 14) % vw);
      y = y0 + ((i * 97.7 + t * (46 + (i % 7) * 6)) % vh);
      ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.6, 0, TAU); ctx.fill();
    }
    return;
  }
  // rain and storm
  ctx.fillStyle = w === 'storm' ? 'rgba(14,22,50,0.26)' : 'rgba(20,30,60,0.16)';
  ctx.fillRect(x0, y0, vw, vh);
  ctx.strokeStyle = 'rgba(190,215,255,0.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'butt';
  n = w === 'storm' ? 60 : 40;
  ctx.beginPath();
  for (i = 0; i < n; i++) {
    x = x0 + ((i * 137.5 + t * 120) % vw);
    y = y0 + ((i * 91.7 + t * 860) % vh);
    ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18);
  }
  ctx.stroke();
  if (w === 'storm' && (Math.floor(t / 3) * 7919 % 7) === 0 && (t % 3) < 0.13) {
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(x0, y0, vw, vh);
  }
}

function renderGame(ctx, S, viewW, viewH) {
  // LOW detail on old or weak devices: fewer shadows and no paint gradients
  S.lod = (typeof save !== 'undefined' && save && save.settings && save.settings.quality <= 0.6) ? 0 : 1;
  if (S.inside) { drawInterior(ctx, S, viewW, viewH); return; }
  var W = S.world, th = W.theme;
  ctx.save();
  var shx = 0, shy = 0;
  if (S.cam.shake > 0.3) { shx = (Math.random() - 0.5) * S.cam.shake; shy = (Math.random() - 0.5) * S.cam.shake; }
  ctx.translate(Math.round(viewW / 2 - S.cam.x + shx), Math.round(viewH / 2 - S.cam.y + shy));
  var x0 = S.cam.x - viewW / 2 - 40, y0 = S.cam.y - viewH / 2 - 40, x1 = x0 + viewW + 80, y1 = y0 + viewH + 80;

  // ground, beach, sea
  ctx.fillStyle = th.water; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = th.beach; ctx.fillRect(-190, -190, W.size + 380, W.size + 380);
  ctx.fillStyle = th.ground; ctx.fillRect(0, 0, W.size, W.size);

  drawRoads(ctx, S, W, x0, y0, x1, y1);
  drawCells(ctx, S, W, x0, y0, x1, y1);
  drawBuildings(ctx, S, W, x0, y0, x1, y1);
  drawPickups(ctx, S);
  drawEntities(ctx, S);
  if (S.pet) drawPet(ctx, S.pet, S.time);
  drawBullets(ctx, S);
  drawParticles(ctx, S);

  // night overlay
  if (S.dark > 0.02) {
    ctx.fillStyle = 'rgba(8,12,40,' + (S.dark * 0.5).toFixed(3) + ')';
    ctx.fillRect(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80);
  }
  if (W.def && (W.def.planet || W.def.era === 'future')) {
    var si; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (si = 0; si < 70; si++) { var sx2 = x0 + ((si * 733 + 101) % Math.max(1, x1 - x0)), sy2 = y0 + ((si * 389 + 57) % Math.max(1, y1 - y0));
      ctx.fillRect(sx2, sy2, si % 5 === 0 ? 2.4 : 1.3, si % 5 === 0 ? 2.4 : 1.3); }
    ctx.fillStyle = 'rgba(176,122,255,0.5)'; ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * 0.82, y0 + (y1 - y0) * 0.16, 42, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(95,242,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath();
    ctx.ellipse(x0 + (x1 - x0) * 0.82, y0 + (y1 - y0) * 0.16, 74, 18, -0.35, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(42,255,200,0.4)'; ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * 0.12, y0 + (y1 - y0) * 0.2, 24, 0, TAU); ctx.fill();
  }
  drawWeather(ctx, S, x0, y0, x1, y1);
  drawMarkers(ctx, S);
  ctx.restore();
}

function drawMinimap(ctx, S, size) {
  if (S.inside) { drawInsideMinimap(ctx, S, size); return; }
  var W = S.world, n = W.n, B = W.B, HR = W.HR, i, j, c, k;
  var s = size / W.size, hr = Math.max(1.4, HR * s);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#1c2636'; ctx.fillRect(0, 0, size, size);
  // blocks
  for (j = 0; j < n; j++) {
    for (i = 0; i < n; i++) {
      c = W.cells[j * n + i];
      if (c.type === 'w') ctx.fillStyle = '#2f6fa8';
      else if (c.type === 'p') ctx.fillStyle = '#3f7a4a';
      else ctx.fillStyle = '#3a4a60';
      ctx.fillRect(c.x * s, c.y * s, c.w * s, c.h * s);
    }
  }
  // roads
  ctx.fillStyle = '#93a0b4';
  for (k = 0; k <= n; k++) {
    ctx.fillRect(0, k * B * s - hr, size, hr * 2);
    ctx.fillRect(k * B * s - hr, 0, hr * 2, size);
  }
  // mission enemies
  for (i = 0; i < S.enemies.length; i++) {
    var e = S.enemies[i]; if (e.dead) continue;
    ctx.fillStyle = e.kind === 'cop' ? '#ff4d4d' : '#ff8a5a';
    ctx.fillRect(e.x * s - 2, e.y * s - 2, 4, 4);
  }
  // owned business pending (orange)
  for (i = 0; i < S.markers.length; i++) {
    var m = S.markers[i];
    if (m.kind === 'biz' || m.kind === 'safe' || m.kind === 'spray' || m.kind === 'contact' || m.kind === 'venue' || m.kind === 'portal') {
      ctx.fillStyle = MARK_COLORS[m.kind];
      ctx.fillRect(m.x * s - 3, m.y * s - 3, 6, 6);
    }
  }
  // active mission marker (yellow, pulsing)
  var pulse = 0.5 + 0.5 * Math.sin(S.time * 6);
  for (i = 0; i < S.markers.length; i++) {
    if (S.markers[i].kind !== 'mission') continue;
    var mm = S.markers[i];
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(mm.x * s, mm.y * s, 3.4 + pulse * 2, 0, TAU); ctx.fill();
  }
  // player
  var P = S.player;
  ctx.save();
  ctx.translate(P.x * s, P.y * s);
  ctx.rotate(P.angle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -4.5); ctx.lineTo(-2.5, 0); ctx.lineTo(-5, 4.5); ctx.closePath(); ctx.fill();
  ctx.restore();
  // district + gang territory label (Solo: know whose streets these are)
  if (typeof districtForMap === 'function') {
    var dd = districtForMap(W.id);
    if (dd) {
      var gang = (dd.gang && typeof gangById === 'function') ? gangById(dd.gang) : null;
      ctx.fillStyle = 'rgba(10,14,22,0.82)'; ctx.fillRect(0, size - 17, size, 17);
      if (gang) { ctx.fillStyle = gang.colors[0]; ctx.fillRect(0, size - 17, 5, 17); ctx.fillStyle = gang.colors[1]; ctx.fillRect(5, size - 17, 5, 17); }
      ctx.fillStyle = '#ffffff'; ctx.font = '700 10px Segoe UI, Roboto, Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(dd.name + ' - ' + (gang ? gang.name : 'Contested'), 14, size - 8);
    }
  }
  // frame
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
}

/* ---------------- interiors: rooms you walk into ---------------- */

function interiorZoom(I, viewW, viewH) {
  return clamp(Math.min(viewW / (I.w + 70), viewH / (I.h + 70)), 1, 2.2);
}

var INTERIOR_STYLE = {
  store: { floor: '#e6dfcf', floor2: '#d5cbb6', wall: '#4a5568', wallTop: '#5d6b83', trim: '#8a5a3a', checker: 1 },
  bar: { floor: '#4a3228', floor2: '#3a2720', wall: '#2e2436', wallTop: '#41304d', trim: '#7a4530', checker: 0 },
  diner: { floor: '#efece4', floor2: '#dcd7ca', wall: '#7a3434', wallTop: '#983f3f', trim: '#c9483f', checker: 1 },
  pawn: { floor: '#d3cbbd', floor2: '#c2b8a6', wall: '#463a5a', wallTop: '#5a4a72', trim: '#5a4a3a', checker: 0 },
  bank: { floor: '#e2e7ee', floor2: '#cfd7e2', wall: '#3b4a63', wallTop: '#4d6080', trim: '#b08a2e', checker: 1 },
  home: { floor: '#b99b79', floor2: '#a88765', wall: '#536273', wallTop: '#718399', trim: '#d0a56e', checker: 0 },
  apartment: { floor: '#a8a29a', floor2: '#98928a', wall: '#5a6474', wallTop: '#76849a', trim: '#c98f5a', checker: 0 },
  office: { floor: '#c9cfd8', floor2: '#b8c0cc', wall: '#44546e', wallTop: '#5a6e8c', trim: '#4aa0c0', checker: 1 },
  warehouse: { floor: '#9a958c', floor2: '#8a857c', wall: '#5c564c', wallTop: '#776f60', trim: '#e2a43a', checker: 0 },
  clinic: { floor: '#e8f0ee', floor2: '#d4e4e0', wall: '#4a7a72', wallTop: '#63968c', trim: '#e23b3b', checker: 1 },
  gym: { floor: '#6a6f78', floor2: '#5c616a', wall: '#3f4654', wallTop: '#576274', trim: '#e07a3a', checker: 0 },
  garage: { floor: '#7d838c', floor2: '#6d737c', wall: '#4c545e', wallTop: '#66707c', trim: '#3bd67a', checker: 0 },
  park: { floor: '#5f9a54', floor2: '#4d8646', wall: '#35683c', wallTop: '#457a4b', trim: '#d9c89a', checker: 0 },
  plaza: { floor: '#c2b59b', floor2: '#b0a284', wall: '#8f7a5c', wallTop: '#a8906c', trim: '#e8d9a8', checker: 1 },
  parking: { floor: '#585c63', floor2: '#4c5057', wall: '#3a3e45', wallTop: '#4e545e', trim: '#f0d36a', checker: 0 }
};

var PROP_GOODS = ['#e05a5a', '#e8b84a', '#4fae6a', '#5a8ad6', '#d67ab0', '#e07a3a', '#9a7ad6'];

function drawProp(ctx, p, I, st) {
  var x = p.x, y = p.y, w = p.w, h = p.h, i;
  if (p.kind === 'counter') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, x + 3, y + 5, w, h, 5); ctx.fill();
    ctx.fillStyle = p.c || st.trim; rr(ctx, x, y, w, h, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, x + 2, y + 2, w - 4, 5, 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.fillRect(x + 3, y + h - 5, w - 6, 4);
  } else if (p.kind === 'shelf') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + 2, y + 3, w, h);
    ctx.fillStyle = p.c || '#9aa3b2'; rr(ctx, x, y, w, h, 3); ctx.fill();
    for (i = 0; i < 9; i++) {
      ctx.fillStyle = PROP_GOODS[(i + (p.seed || 0)) % PROP_GOODS.length];
      ctx.fillRect(x + 4 + i * (w - 8) / 9, y + 4, (w - 8) / 9 - 3, h - 8);
    }
  } else if (p.kind === 'table') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(x + w / 2 + 3, y + h / 2 + 5, w / 2 + 2, 0, TAU); ctx.fill();
    ctx.fillStyle = p.c || '#c98f5a'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(x + w / 2 - w * 0.1, y + h / 2 - h * 0.1, w / 4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(i * Math.PI / 2 + 0.78) * (w / 2 + 7), y + h / 2 + Math.sin(i * Math.PI / 2 + 0.78) * (h / 2 + 7), 7, 0, TAU); ctx.fill(); }
  } else if (p.kind === 'booth') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, x + 2, y + 4, w, h, 6); ctx.fill();
    ctx.fillStyle = p.c || '#c9483f'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, x + 3, y + 2, w - 6, h / 2 - 2, 4); ctx.fill();
    ctx.fillStyle = 'rgba(30,20,20,0.45)'; rr(ctx, x + w * 0.36, y + h * 0.3, w * 0.28, h * 0.4, 3); ctx.fill();
  } else if (p.kind === 'case') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, x + 3, y + 5, w, h, 6); ctx.fill();
    ctx.fillStyle = p.c || '#33405a'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(150,205,245,0.42)'; rr(ctx, x + 5, y + 5, w - 10, h - 10, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#ffd23f' : '#e8e2d0'; rr(ctx, x + 12 + i * (w - 24) / 4, y + h / 2 - 9, (w - 24) / 4 - 8, 18, 3); ctx.fill();
    }
  } else if (p.kind === 'vault') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(ctx, x + 5, y + 7, w, h, 14); ctx.fill();
    var vg = ctx.createLinearGradient(x, y, x + w, y + h);
    vg.addColorStop(0, '#9aa5b6'); vg.addColorStop(0.5, '#6b7688'); vg.addColorStop(1, '#3f4859');
    ctx.fillStyle = vg; rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; rr(ctx, x + 9, y + 9, w - 18, h - 18, 8); ctx.stroke();
    var cx = x + w / 2, cy = y + h / 2, br = Math.min(w, h) * 0.26;
    ctx.fillStyle = '#2b3240'; ctx.beginPath(); ctx.arc(cx, cy, br, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, br * 0.72, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#d9dee8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (i = 0; i < 3; i++) {
      var a = I.tick * 0.4 + i * Math.PI * 2 / 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * br * 0.62, cy + Math.sin(a) * br * 0.62); ctx.stroke();
    }
    ctx.fillStyle = '#d9dee8'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#232a36';
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 18 + (i % 2) * (w - 36), y + 18 + Math.floor(i / 2) * (h - 36), 5, 0, TAU); ctx.fill(); }
  } else if (p.kind === 'plant') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.arc(x + 3, y + 4, w / 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a4a2f'; ctx.beginPath(); ctx.arc(x, y, w / 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3f8a52'; ctx.beginPath(); ctx.arc(x - 2, y - 2, w / 2 - 5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(x - w * 0.14, y - w * 0.14, w / 5, 0, TAU); ctx.fill();
  }
}

function drawInterior(ctx, S, viewW, viewH) {
  var I = S.inside, st = INTERIOR_STYLE[I.type] || INTERIOR_STYLE.store, w = I.w, h = I.h, t = I.t, i, p, L, n, ix, iy;
  var z = interiorZoom(I, viewW, viewH);
  ctx.fillStyle = '#070a11'; ctx.fillRect(0, 0, viewW, viewH);
  ctx.save();
  ctx.translate(viewW / 2, viewH / 2); ctx.scale(z, z); ctx.translate(-S.cam.x, -S.cam.y);
  // floor
  ctx.fillStyle = st.floor; ctx.fillRect(0, 0, w, h);
  if (st.checker) {
    ctx.fillStyle = st.floor2;
    for (iy = 0; iy < Math.ceil(h / 40); iy++) for (ix = 0; ix < Math.ceil(w / 40); ix++) if ((ix + iy) % 2 === 0) ctx.fillRect(ix * 40, iy * 40, 40, 40);
  } else {
    ctx.fillStyle = st.floor2;
    for (iy = 0; iy < h / 44; iy++) ctx.fillRect(0, iy * 44, w, 2);
  }
  // rug
  if (I.type === 'bar' || I.type === 'bank') {
    ctx.fillStyle = I.type === 'bank' ? 'rgba(120,50,50,0.30)' : 'rgba(140,60,80,0.35)';
    rr(ctx, w * 0.24, h * 0.42, w * 0.52, h * 0.2, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,130,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // furniture and fittings
  for (i = 0; i < I.props.length; i++) drawProp(ctx, I.props[i], I, st);
  // walls with the door gap at the bottom
  ctx.fillStyle = st.wall;
  ctx.fillRect(0, 0, w, t); ctx.fillRect(0, 0, t, h); ctx.fillRect(w - t, 0, t, h);
  ctx.fillRect(0, h - t, w / 2 - 40, t); ctx.fillRect(w / 2 + 40, h - t, w / 2 - 40, t);
  ctx.fillStyle = st.wallTop; ctx.fillRect(t, t, w - 2 * t, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(t, t, 6, h - 2 * t); ctx.fillRect(w - t - 6, t, 6, h - 2 * t); ctx.fillRect(t, t, w - 2 * t, 6);
  // door mat
  ctx.fillStyle = 'rgba(86,217,122,0.25)'; rr(ctx, w / 2 - 42, h - 44, 84, 36, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(86,217,122,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '800 13px Segoe UI, Roboto, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#b8f5c0'; ctx.fillText('EXIT', w / 2, h - 26);
  // sign on the top wall
  ctx.fillStyle = '#ffe08a'; ctx.font = '800 17px Segoe UI, Roboto, Arial, sans-serif';
  ctx.fillText(I.venue.name, w / 2, t / 2 + 1);
  // people
  for (i = 0; i < I.npcs.length; i++) {
    n = I.npcs[i];
    if (n.gone) continue;
    drawPerson(ctx, n.x, n.y, n.angle, n.shirt, n.pants, n.skin, 9, false, 0, n.walk || 0, n.flee > 0 || !!n.moving);
    if (n.name) {
      ctx.font = '700 11px Segoe UI, Roboto, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(10,14,22,0.72)';
      var lw = ctx.measureText(n.name).width + 10;
      rr(ctx, n.x - lw / 2, n.y - 30, lw, 15, 4); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillText(n.name, n.x, n.y - 22);
    }
  }
  // loot markers
  var pulse = 0.5 + 0.5 * Math.sin(S.time * 5);
  for (i = 0; i < I.loots.length; i++) {
    L = I.loots[i];
    if (L.taken) continue;
    var col = L.kind === 'vault' ? '#ffd23f' : (L.kind === 'case' ? '#b58cff' : '#3ddc84');
    ctx.globalAlpha = 0.2 + 0.1 * pulse; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(L.x, L.y, 26 + pulse * 3, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(L.x, L.y, 26, 0, TAU); ctx.stroke();
    if (L.holdT > 0 && L.hold > 0) {
      ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(L.x, L.y);
      ctx.arc(L.x, L.y, 26, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(L.holdT / L.hold, 0, 1)); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = col; ctx.font = '800 15px Segoe UI, Roboto, Arial, sans-serif';
    ctx.fillText(L.kind === 'case' ? 'G' : '$', L.x, L.y + 1);
  }
  // the player
  var P = S.player;
  drawPerson(ctx, P.x, P.y, P.angle, P.outfit.shirt, P.outfit.pants, P.outfit.skin, 10.5, false, 0, P.walk || 0, !!P.moving, P.look);
  ctx.restore();
  if (S.pet && S.inside) { var pp = S.pet; drawPet(ctx, { x: pp.x, y: pp.y, angle: pp.angle, pet: pp.pet }, S.time); }
  // indoor light tint at night
  if (S.dark > 0.3) { ctx.fillStyle = 'rgba(6,8,18,' + (0.22 * S.dark).toFixed(3) + ')'; ctx.fillRect(0, 0, viewW, viewH); }
}

function drawInsideMinimap(ctx, S, size) {
  var I = S.inside, P = S.player, s = Math.min(size / (I.w + 40), size / (I.h + 40)), ox = (size - I.w * s) / 2, oy = (size - I.h * s) / 2, i, p;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#1c2636'; ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#50607a'; ctx.fillRect(ox, oy, I.w * s, I.h * s);
  ctx.fillStyle = '#8a6a4a';
  for (i = 0; i < I.props.length; i++) { p = I.props[i]; ctx.fillRect(ox + p.x * s, oy + p.y * s, Math.max(2, p.w * s), Math.max(2, p.h * s)); }
  ctx.fillStyle = '#ffd23f';
  for (i = 0; i < I.loots.length; i++) { var L = I.loots[i]; if (L.taken) continue; ctx.beginPath(); ctx.arc(ox + L.x * s, oy + L.y * s, 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#56d97a'; ctx.fillRect(ox + I.exit.x * s - 4, oy + I.exit.y * s - 4, 8, 8);
  ctx.save(); ctx.translate(ox + P.x * s, oy + P.y * s); ctx.rotate(P.angle);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 3.5); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
}

/* small colored preview used by the map editor */
function drawMapPreview(canvas, def) {
  var ctx = canvas.getContext('2d');
  var W = CFG.n * CFG.block, size = canvas.width, s = size / W, B = CFG.block, HR = CFG.halfRoad;
  var th = THEMES[def.theme] || THEMES.solara, i, j, k;
  ctx.fillStyle = th.road; ctx.fillRect(0, 0, size, size);
  for (j = 0; j < CFG.n; j++) {
    for (i = 0; i < CFG.n; i++) {
      var ch = (def.rows[j] && def.rows[j].charAt(i)) || 'b';
      var x = (i * B + HR) * s, y = (j * B + HR) * s, w = (B - 2 * HR) * s;
      if (ch === 'w') ctx.fillStyle = th.water;
      else if (ch === 'p') ctx.fillStyle = th.park;
      else if (ch === 'k') ctx.fillStyle = th.parking;
      else if (ch === 'x') ctx.fillStyle = th.sidewalk;
      else ctx.fillStyle = th.bld[0];
      ctx.fillRect(x, y, w, w);
      if (ch === 'b') {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(x + w * 0.14, y + w * 0.14, w * 0.72, w * 0.72);
        ctx.fillStyle = th.bld[2];
        ctx.fillRect(x + w * 0.2, y + w * 0.2, w * 0.6, w * 0.6);
      }
      void k;
    }
  }
  // safe / spray / business hints
  var pt = function (ix, iy) { return [ix * B * s, iy * B * s]; };
  var dots = [[def.safe, '#56d97a'], [def.spray, '#b56bff']].concat((def.bizAt || []).map(function (a) { return [a, '#ff9f43']; }));
  for (k = 0; k < dots.length; k++) {
    if (!dots[k][0]) continue;
    var p = pt(dots[k][0][0], dots[k][0][1]);
    ctx.fillStyle = dots[k][1];
    ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, TAU); ctx.fill();
  }
  void ctx.fillText;
}


/* Front-facing character preview for the creator (original art). */
function drawCharacterPreview(canvas, look) {
  if (!canvas || !look) return;
  var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  var g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b3a5e'); g.addColorStop(1, '#141a33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(W / 2, H - 26, 70, 14, 0, 0, TAU); ctx.fill();
  var bs = bodyScale(look), cx = W / 2, bw = 46 * bs.w, top = 58;
  // wings / tail behind
  if (look.trait === 'wings') {
    ctx.fillStyle = 'rgba(200,230,255,0.8)';
    ctx.beginPath(); ctx.ellipse(cx - bw - 26, top + 62, 34, 62, 0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + bw + 26, top + 62, 34, 62, -0.5, 0, TAU); ctx.fill();
  }
  if (look.trait === 'tail') {
    ctx.strokeStyle = look.skin; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + bw * 0.6, H - 78); ctx.quadraticCurveTo(cx + bw + 52, H - 60, cx + bw + 44, H - 118); ctx.stroke();
  }
  // legs / skirt / dress
  ctx.fillStyle = look.bottomColor;
  if (look.bottom === 'skirt' || look.top === 'dress') {
    ctx.beginPath(); ctx.moveTo(cx - bw * 0.7, top + 108); ctx.lineTo(cx + bw * 0.7, top + 108);
    ctx.lineTo(cx + bw * 1.05, top + 168); ctx.lineTo(cx - bw * 1.05, top + 168); ctx.closePath(); ctx.fill();
    ctx.fillStyle = look.skin;
    ctx.fillRect(cx - 26, top + 168, 17, 42); ctx.fillRect(cx + 9, top + 168, 17, 42);
  } else {
    var legH = look.bottom === 'shorts' ? 34 : 92;
    ctx.fillRect(cx - bw * 0.62, top + 112, bw * 0.52, legH);
    ctx.fillRect(cx + bw * 0.1, top + 112, bw * 0.52, legH);
    if (look.bottom === 'shorts') { ctx.fillStyle = look.skin; ctx.fillRect(cx - bw * 0.62, top + 146, bw * 0.52, 58); ctx.fillRect(cx + bw * 0.1, top + 146, bw * 0.52, 58); }
  }
  // shoes
  ctx.fillStyle = look.shoes;
  rr(ctx, cx - bw * 0.72, H - 34, 34, 13, 6); ctx.fill();
  rr(ctx, cx + bw * 0.72 - 34, H - 34, 34, 13, 6); ctx.fill();
  // torso
  ctx.fillStyle = look.topColor;
  rr(ctx, cx - bw, top + 44, bw * 2, 76, 18); ctx.fill();
  if (look.top === 'jacket' || look.top === 'suit') { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(cx - 13, top + 44); ctx.lineTo(cx + 13, top + 44); ctx.lineTo(cx, top + 96); ctx.closePath(); ctx.fill(); }
  if (look.top === 'hoodie') { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 9, top + 52); ctx.lineTo(cx - 9, top + 76); ctx.moveTo(cx + 9, top + 52); ctx.lineTo(cx + 9, top + 76); ctx.stroke(); }
  // arms
  ctx.fillStyle = look.top === 'tank' ? look.skin : look.topColor;
  rr(ctx, cx - bw - 20, top + 50, 20, 78, 10); ctx.fill();
  rr(ctx, cx + bw, top + 50, 20, 78, 10); ctx.fill();
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(cx - bw - 10, top + 134, 10, 0, TAU); ctx.arc(cx + bw + 10, top + 134, 10, 0, TAU); ctx.fill();
  if (look.accessory === 'chain') { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, top + 48, 22, 0.25, Math.PI - 0.25); ctx.stroke(); }
  // long hair behind head/shoulders
  if (look.hairStyle === 'long' || look.hairStyle === 'dreads' || look.hairStyle === 'braids') {
    ctx.fillStyle = look.hairColor;
    rr(ctx, cx - 40, top - 34, 80, 118, 30); ctx.fill();
    if (look.hairStyle !== 'long') {
      ctx.strokeStyle = look.hairColor; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 11, top - 28); ctx.lineTo(cx + i * 13, top + 92); ctx.stroke(); }
    }
  }
  // head
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.ellipse(cx, top, 34, 40, 0, 0, TAU); ctx.fill();
  if (look.trait === 'spots') { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(cx - 20, top + 12, 6, 0, TAU); ctx.arc(cx + 24, top - 14, 5, 0, TAU); ctx.fill(); }
  // hair top
  if (look.hairStyle !== 'bald') {
    ctx.fillStyle = look.hairColor;
    ctx.beginPath(); ctx.ellipse(cx, top - 24, 36, look.hairStyle === 'curly' ? 30 : 22, 0, Math.PI, TAU); ctx.fill();
    if (look.hairStyle === 'ponytail') { ctx.beginPath(); ctx.ellipse(cx + 42, top + 22, 13, 52, -0.25, 0, TAU); ctx.fill(); }
    if (look.hairStyle === 'mohawk' || look.hairStyle === 'spikes') { rr(ctx, cx - 8, top - 66, 16, 38, 7); ctx.fill(); }
    if (look.hairStyle === 'curly') { for (var j = -3; j <= 3; j++) { ctx.beginPath(); ctx.arc(cx + j * 11, top - 36 + Math.abs(j) * 3, 13, 0, TAU); ctx.fill(); } }
  }
  // traits on head
  ctx.strokeStyle = look.skin; ctx.fillStyle = look.skin; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (look.trait === 'antenna' || look.species === 'alien') {
    ctx.beginPath(); ctx.moveTo(cx - 16, top - 34); ctx.lineTo(cx - 30, top - 66); ctx.moveTo(cx + 16, top - 34); ctx.lineTo(cx + 30, top - 66); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - 31, top - 69, 7, 0, TAU); ctx.arc(cx + 31, top - 69, 7, 0, TAU); ctx.fill();
  }
  if (look.trait === 'horns') { ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(cx - 30, top - 24); ctx.lineTo(cx - 44, top - 58); ctx.lineTo(cx - 14, top - 36); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 30, top - 24); ctx.lineTo(cx + 44, top - 58); ctx.lineTo(cx + 14, top - 36); ctx.closePath(); ctx.fill(); }
  if (look.trait === 'ears') { ctx.fillStyle = look.skin; ctx.beginPath(); ctx.ellipse(cx - 44, top - 18, 24, 9, -0.6, 0, TAU); ctx.ellipse(cx + 44, top - 18, 24, 9, 0.6, 0, TAU); ctx.fill(); }
  if (look.trait === 'fins') { ctx.fillStyle = 'rgba(122,215,255,0.85)'; ctx.beginPath(); ctx.ellipse(cx - 42, top + 4, 20, 9, -0.4, 0, TAU); ctx.ellipse(cx + 42, top + 4, 20, 9, 0.4, 0, TAU); ctx.fill(); }
  // face
  var er = look.eyes === 'big' || look.eyes === 'alien' ? 6 : 4.2;
  ctx.fillStyle = look.eyes === 'glow' ? '#7ad7ff' : look.eyeColor;
  ctx.beginPath(); ctx.ellipse(cx - 14, top - 2, er, look.eyes === 'narrow' ? 2 : er * 1.25, 0, 0, TAU);
  ctx.ellipse(cx + 14, top - 2, er, look.eyes === 'narrow' ? 2 : er * 1.25, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,25,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (look.face === 'happy') ctx.arc(cx, top + 14, 13, 0.15, Math.PI - 0.15);
  else if (look.face === 'serious' || look.face === 'tough') { ctx.moveTo(cx - 10, top + 20); ctx.lineTo(cx + 10, top + 20); }
  else if (look.face === 'cool' || look.face === 'mysterious') ctx.arc(cx + 3, top + 13, 10, 0.3, Math.PI - 0.7);
  else ctx.arc(cx, top + 12, 10, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // accessories
  var ac = look.accessoryColor;
  if (look.accessory === 'glasses' || look.accessory === 'shades') {
    ctx.strokeStyle = ac; ctx.lineWidth = 3.5;
    ctx.strokeRect(cx - 27, top - 13, 24, 19); ctx.strokeRect(cx + 3, top - 13, 24, 19);
    if (look.accessory === 'shades') { ctx.fillStyle = ac; ctx.fillRect(cx - 27, top - 13, 54, 19); }
  }
  if (look.accessory === 'cap' || look.accessory === 'hat') {
    ctx.fillStyle = ac; ctx.beginPath(); ctx.ellipse(cx, top - 34, look.accessory === 'hat' ? 52 : 38, 16, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(cx - (look.accessory === 'hat' ? 56 : 30), top - 36, look.accessory === 'hat' ? 112 : 72, 8);
  }
  if (look.accessory === 'earrings') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx - 35, top + 12, 5, 0, TAU); ctx.arc(cx + 35, top + 12, 5, 0, TAU); ctx.fill(); }
  if (look.accessory === 'mask') { ctx.fillStyle = ac; rr(ctx, cx - 24, top + 4, 48, 28, 10); ctx.fill(); }
  if (look.accessory === 'headphones') { ctx.strokeStyle = ac; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, top - 4, 40, Math.PI, TAU); ctx.stroke(); ctx.fillStyle = ac; rr(ctx, cx - 46, top - 10, 13, 28, 6); ctx.fill(); rr(ctx, cx + 33, top - 10, 13, 28, 6); ctx.fill(); }
  ctx.fillStyle = '#fff'; ctx.font = '800 17px Segoe UI, Roboto, Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText((look.name || 'Solo') + ' · ' + look.gender + ' · ' + look.species, cx, H - 8);
  ctx.textAlign = 'left';
}
