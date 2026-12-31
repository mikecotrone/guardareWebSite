/* The try-it section on Home: Level 2 of Brindlewick Tower, a building we made up.
   Move an access point and the predicted Wi-Fi signal follows; unplug a switch and its access points go with it.
   Everything is worked out here in the browser. Nothing is sent anywhere and no network is touched.
   A simplified prediction: one floor, one band (6 GHz, low power), a loss for distance and a loss for each wall crossed. */
(function () {
  var root = document.getElementById('try'), canvas = root && root.querySelector('canvas'), svg = root && root.querySelector('svg.try-over');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d'); if (!ctx) return;

  /* ---------- the floor, in meters from the north-west corner ---------- */
  var W = 72, D = 36, CORE = [24, 13, 48, 23];
  var ROOMS = [   /* words key, number, x, y, width, depth */
    ['sales', '', 0, 0, 21.6, 14], ['meet', '2.1', 0, 14, 7.2, 8], ['meet', '2.2', 7.2, 14, 7.2, 8], ['meet', '2.3', 14.4, 14, 7.2, 8], ['mkt', '', 0, 22, 21.6, 14],
    ['off', '201', 21.6, 0, 4.8, 10.6], ['off', '202', 26.4, 0, 4.8, 10.6], ['off', '203', 31.2, 0, 4.8, 10.6], ['off', '204', 36, 0, 4.8, 10.6], ['off', '205', 40.8, 0, 4.8, 10.6], ['off', '206', 45.6, 0, 4.8, 10.6],
    ['break', '', 21.6, 25.4, 14.4, 10.6], ['conf', '2', 36, 25.4, 14.4, 10.6], ['care', '', 50.4, 0, 21.6, 18], ['fin', '', 50.4, 18, 21.6, 18]];
  var CELLS = [[24, 13, 4, 5], [28, 13, 4.6, 5], [32.6, 13, 6.8, 5], [39.4, 13, 4.6, 5], [44, 13, 4, 5], [24, 18, 4, 5], [28, 18, 8, 5], [36, 18, 8, 5], [44, 18, 4, 5]];
  var CLOSETS = [{ id: 'W', x: 26, y: 15.5 }, { id: 'E', x: 46, y: 20.5 }];
  var START = { 'AP-201': [11, 7], 'AP-202': [11, 29], 'AP-203': [24.5, 31], 'AP-204': [29, 31.5], 'AP-205': [61, 9], 'AP-206': [61, 27] };
  var GONE = ['AP-201', 'AP-203'];   /* what hangs on the switch a visitor may unplug */

  /* walls: every room edge once, however many rooms share it; drywall 3 dB, the concrete core 15 dB */
  var WALLS = (function () {
    var lines = {};
    function add(v, at, a, b, db) { if (at <= 0 || at >= (v ? W : D)) return; var k = (v ? 'v' : 'h') + at.toFixed(1) + '/' + db; (lines[k] = lines[k] || { v: v, at: at, db: db, s: [] }).s.push([a, b]); }
    function box(x, y, w, d, db) { add(true, x, y, y + d, db); add(true, x + w, y, y + d, db); add(false, y, x, x + w, db); add(false, y + d, x, x + w, db); }
    ROOMS.forEach(function (r) { box(r[2], r[3], r[4], r[5], 3); }); CELLS.forEach(function (c) { box(c[0], c[1], c[2], c[3], 15); });
    var out = [];
    Object.keys(lines).forEach(function (k) {
      var l = lines[k], s = l.s.sort(function (a, b) { return a[0] - b[0]; }), cur = null;
      s.forEach(function (q) { if (cur && q[0] <= cur.b + 0.01) cur.b = Math.max(cur.b, q[1]); else { cur = { v: l.v, at: l.at, a: q[0], b: q[1], db: l.db }; out.push(cur); } });
    });
    return out;
  })();
  function through(sx, sy, x, y) {
    var loss = 0;
    for (var i = 0; i < WALLS.length; i++) {
      var w = WALLS[i], p = w.v ? sx : sy, q = w.v ? x : y; if ((p < w.at) === (q < w.at)) continue;
      var c = (w.v ? sy : sx) + (w.v ? y - sy : x - sx) * (w.at - p) / (q - p); if (c >= w.a && c <= w.b) loss += w.db;
    }
    return loss;
  }
  var GOOD = -67;
  function signal(sx, sy, x, y) { var dx = x - sx, dy = y - sy, d = Math.sqrt(dx * dx + dy * dy + 3.24); return -33 - 26.5 * Math.log(Math.max(d, 1)) / Math.LN10 - through(sx, sy, x, y); }

  /* ---------- one layer for each access point, so that moving one is quick ---------- */
  var R = 0.25, NX = W / R, NY = D / R, layers = {}, best = new Float32Array(NX * NY), pos = {}, down = false, moved = null, before = null, chosen = 'AP-203', shown = 0;
  function layer(id) { var a = layers[id] || (layers[id] = new Float32Array(NX * NY)), p = pos[id]; for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) a[j * NX + i] = signal(p[0], p[1], (i + 0.5) * R + 0.003, (j + 0.5) * R + 0.003); }
  function live() { return Object.keys(pos).filter(function (id) { return !(down && GONE.indexOf(id) > -1); }); }
  function merge() { best.fill(-200); live().forEach(function (id) { var a = layers[id]; for (var k = 0; k < a.length; k++) if (a[k] > best[k]) best[k] = a[k]; }); }
  function inCore(x, y) { return x > CORE[0] && x < CORE[2] && y > CORE[1] && y < CORE[3]; }
  function share(x0, y0, x1, y1) { var n = 0, k = 0; for (var j = Math.round(y0 / R); j < Math.round(y1 / R); j++) for (var i = Math.round(x0 / R); i < Math.round(x1 / R); i++) { if (inCore((i + 0.5) * R, (j + 0.5) * R)) continue; n++; if (best[j * NX + i] >= GOOD) k++; } return n ? Math.round(100 * k / n) : 0; }

  /* ---------- the view: the whole floor, or its west half on a phone ---------- */
  var small = matchMedia('(max-width: 760px)');
  function view() { return small.matches ? 36 : 72; }
  function words(k) { var el = root.querySelector('[data-try="' + k + '"]'); return el ? el.textContent : ''; }
  function $(k) { return root.querySelector('[data-out="' + k + '"]'); }

  var STOPS = [[-92, 120, 40, 36, 0], [-85, 226, 78, 62, 0.74], [-76, 243, 150, 22, 0.8], [-67, 241, 196, 30, 0.8], [-58, 46, 200, 113, 0.78], [-45, 52, 214, 190, 0.88]];
  function color(d) { var i, a, b, k; if (d <= -92) return STOPS[0].slice(1); for (i = 1; i < STOPS.length; i++) if (d <= STOPS[i][0]) { a = STOPS[i - 1]; b = STOPS[i]; k = (d - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map(function (n) { return a[n] + (b[n] - a[n]) * k; }); } return STOPS[5].slice(1); }
  var LUT = []; for (var q = 0; q <= 500; q++) LUT.push(color(-92 + q / 10));
  var heat = document.createElement('canvas');

  function paint() {
    var vw = view(), cw = vw / R, box = canvas.parentNode.getBoundingClientRect(), w = Math.round(box.width) || 760, h = Math.round(w * D / vw), dpr = Math.min(window.devicePixelRatio || 1, 2), s = w / vw;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    heat.width = cw; heat.height = NY; var hc = heat.getContext('2d'), im = hc.createImageData(cw, NY), px = im.data, i, j, o, c;
    for (j = 0; j < NY; j++) for (i = 0; i < cw; i++) { c = LUT[Math.max(0, Math.min(500, Math.round((best[j * NX + i] + 92) * 10)))]; o = (j * cw + i) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = c[3] * 255; }
    hc.putImageData(im, 0, 0);
    ctx.fillStyle = '#0D1A1D'; ctx.fillRect(0, 0, w, h); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(heat, 0, 0, w, h);
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(221,235,235,.42)'; ROOMS.forEach(function (r) { ctx.strokeRect(r[2] * s, r[3] * s, r[4] * s, r[5] * s); });
    ctx.fillStyle = '#15282C'; ctx.fillRect(CORE[0] * s, CORE[1] * s, (CORE[2] - CORE[0]) * s, (CORE[3] - CORE[1]) * s); ctx.strokeStyle = 'rgba(221,235,235,.55)'; CELLS.forEach(function (r) { ctx.strokeRect(r[0] * s, r[1] * s, r[2] * s, r[3] * s); });
    /* the line where the signal stops being strong */
    ctx.beginPath();
    var M = { 1: 'lt', 14: 'lt', 2: 'tr', 13: 'tr', 4: 'rb', 11: 'rb', 8: 'bl', 7: 'bl', 3: 'lr', 12: 'lr', 6: 'tb', 9: 'tb', 5: 'lt', 10: 'tr' };
    for (j = 0; j < NY - 1; j++) for (i = 0; i < cw - 1; i++) {
      var mx = (i + 1) * R, my = (j + 1) * R; if (mx > 23.6 && mx < 48.4 && my > 12.6 && my < 23.4) continue;
      var a = best[j * NX + i], b = best[j * NX + i + 1], e = best[(j + 1) * NX + i + 1], f = best[(j + 1) * NX + i];
      var k = (a >= GOOD ? 1 : 0) | (b >= GOOD ? 2 : 0) | (e >= GOOD ? 4 : 0) | (f >= GOOD ? 8 : 0); if (!k || k === 15) continue;
      var x = (i + 0.5) * R, y = (j + 0.5) * R, P = { t: [x + R * (GOOD - a) / (b - a), y], r: [x + R, y + R * (GOOD - b) / (e - b)], b: [x + R * (GOOD - f) / (e - f), y + R], l: [x, y + R * (GOOD - a) / (f - a)] };
      ctx.moveTo(P[M[k][0]][0] * s, P[M[k][0]][1] * s); ctx.lineTo(P[M[k][1]][0] * s, P[M[k][1]][1] * s);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.stroke();
    overlay(w, h, s, vw);
  }

  /* ---------- names, closets and access points ---------- */
  var NS = 'http://www.w3.org/2000/svg', aps = {};
  function make(tag, at, into) { var el = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { el.setAttribute(k, at[k]); }); if (into) into.appendChild(el); return el; }
  var gRooms = make('g', { 'class': 'try-rooms', 'aria-hidden': 'true' }, svg), gClosets = make('g', { 'aria-hidden': 'true' }, svg), gTrail = make('g', { 'aria-hidden': 'true' }, svg), gAps = make('g', {}, svg);
  Object.keys(START).forEach(function (id) {
    var g = aps[id] = make('g', { 'class': 'try-ap', tabindex: '0', role: 'button', 'data-ap': id }, gAps);
    make('circle', { r: 22, 'class': 'hit' }, g); make('circle', { r: 17, 'class': 'ring' }, g); make('circle', { r: 12, 'class': 'halo' }, g); make('circle', { r: 8.5, 'class': 'dot' }, g); make('circle', { r: 4, 'class': 'eye' }, g); make('path', { d: 'M-4-4l8 8m0-8l-8 8', 'class': 'cross' }, g);
    make('rect', { x: -26, y: 15, width: 52, height: 18, rx: 9, 'class': 'tag' }, g); make('text', { y: 28, 'text-anchor': 'middle' }, g).textContent = id;
  });
  function room(r) { var n = words('r.' + r[0]); return r[1] ? n + ' ' + r[1] : n; }
  function overlay(w, h, s, vw) {
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); var tiny = vw === 36;
    gRooms.textContent = ''; ROOMS.forEach(function (r) { var x0 = r[2], x1 = Math.min(vw, r[2] + r[4]); if (x0 >= vw) return; make('text', { x: (x0 + x1) / 2 * s, y: r[3] * s + (tiny ? 14 : 18), 'text-anchor': 'middle', 'font-size': tiny ? 10 : r[0] === 'off' ? 11 : 12 }, gRooms).textContent = r[0] === 'off' ? r[1] : room(r); });
    gClosets.textContent = ''; CLOSETS.forEach(function (c) {
      if (c.x > vw) return; var bad = down && c.id === 'W', g = make('g', { transform: 'translate(' + c.x * s + ' ' + c.y * s + ')', 'class': bad ? 'bad' : '' }, gClosets);
      if (bad) { make('circle', { r: s * 5, 'class': 'alarm' }, g); make('circle', { r: s * 3.4, 'class': 'alarm' }, g); }
      make('rect', { x: -9, y: -11, width: 18, height: 22, rx: 2.5, 'class': 'rack' }, g); [0, 1, 2].forEach(function (i) { make('rect', { x: -6, y: -8 + i * 6, width: 12, height: 3.6, rx: 1, 'class': 'unit' }, g); make('circle', { cx: -3.6, cy: -6.2 + i * 6, r: 1.2, 'class': 'led' }, g); });
    });
    gTrail.textContent = ''; if (moved && !down) { var a = START[moved], b = pos[moved], dx = (b[0] - a[0]) * s, dy = (b[1] - a[1]) * s, L = Math.sqrt(dx * dx + dy * dy); if (L > 44 && a[0] < vw) { make('circle', { cx: a[0] * s, cy: a[1] * s, r: 11, 'class': 'from' }, gTrail); make('path', { d: 'M' + (a[0] * s + dx / L * 15) + ' ' + (a[1] * s + dy / L * 15) + 'L' + (b[0] * s - dx / L * 22) + ' ' + (b[1] * s - dy / L * 22), 'class': 'trail' }, gTrail); } }
    Object.keys(aps).forEach(function (id) {
      var g = aps[id], p = pos[id], off = down && GONE.indexOf(id) > -1; g.setAttribute('transform', 'translate(' + p[0] * s + ' ' + p[1] * s + ')'); g.style.display = p[0] > vw ? 'none' : '';
      g.setAttribute('class', 'try-ap' + (off ? ' off' : '') + (id === chosen && !off ? ' on' : '') + (id === 'AP-203' && !moved && !down ? ' nudge' : '')); g.setAttribute('aria-label', words('aria').replace('{ap}', id)); g.setAttribute('aria-pressed', id === chosen ? 'true' : 'false');
    });
  }

  /* ---------- the words beside the plan ---------- */
  function read() {
    var vw = view(), now = share(0, 0, vw, D), half = vw === 36; shown = now; $('pct').textContent = now + '%'; $('area').textContent = words(half ? 'areaw' : 'area');
    $('sub').textContent = down ? words('wasbr').replace('{n}', before[half ? 1 : 0]) : moved ? words('was').replace('{n}', first[half ? 1 : 0]).replace('{ap}', moved) : words('hint');
    $('reset').hidden = !moved || down;
    var list = ROOMS.filter(function (r) { return r[2] + r[4] <= vw; }).map(function (r) { return [room(r), share(r[2], r[3], r[2] + r[4], r[3] + r[5])]; }).filter(function (r) { return r[1] < 80; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 4);
    var ul = $('rooms'); ul.textContent = ''; list.forEach(function (r) { var li = document.createElement('li'), n = document.createElement('span'), bar = document.createElement('i'), f = document.createElement('b'), v = document.createElement('em'); n.textContent = r[0]; f.style.width = r[1] + '%'; v.textContent = r[1] + '%'; bar.appendChild(f); li.appendChild(n); li.appendChild(bar); li.appendChild(v); ul.appendChild(li); });
    $('short').textContent = words(list.length ? 'short' : 'none');
  }
  function mode() {
    root.querySelector('.try-card').classList.toggle('is-down', down);
    root.querySelectorAll('[data-go]').forEach(function (b) { if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String((b.getAttribute('data-go') === 'down') === down)); });
    $('wifi').hidden = down; $('fault').hidden = !down;
  }
  var tick = false; function draw() { if (tick) return; tick = true; (window.requestAnimationFrame || setTimeout)(function () { tick = false; merge(); paint(); read(); }); }
  function clamp(p) { return [Math.max(0.8, Math.min(view() - 0.8, p[0])), Math.max(0.8, Math.min(D - 0.8, p[1]))]; }
  function put(id, p) { pos[id] = clamp(p); moved = id; layer(id); draw(); }
  function set(on) { if (on === down) return; if (on) { merge(); before = [share(0, 0, 72, D), share(0, 0, 36, D)]; } down = on; mode(); draw(); }
  function again() { Object.keys(START).forEach(function (id) { pos[id] = START[id].slice(); layer(id); }); moved = null; chosen = 'AP-203'; draw(); }

  /* ---------- hands: drag, tap, keys ---------- */
  function at(e) { var b = svg.getBoundingClientRect(), v = view(); return [(e.clientX - b.left) / b.width * v, (e.clientY - b.top) / b.height * D]; }
  function free(id) { return !(down && GONE.indexOf(id) > -1); }
  var hold = null, tapped = null;
  gAps.addEventListener('pointerdown', function (e) { var g = e.target.closest && e.target.closest('.try-ap'); if (!g || (e.button && e.button > 0)) return; var id = g.getAttribute('data-ap'); if (!free(id)) return; var p = at(e); chosen = id; hold = { id: id, dx: pos[id][0] - p[0], dy: pos[id][1] - p[1], far: false }; if (g.setPointerCapture) try { g.setPointerCapture(e.pointerId); } catch (x) {} draw(); });
  svg.addEventListener('pointermove', function (e) { if (!hold) return; var p = at(e), n = [p[0] + hold.dx, p[1] + hold.dy], o = pos[hold.id]; if (!hold.far && Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]) < 0.4) return; hold.far = true; put(hold.id, n); });
  function drop() { if (hold) tapped = Date.now(); hold = null; }
  svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
  svg.addEventListener('click', function (e) { if (tapped && Date.now() - tapped < 400) { tapped = null; return; } if (e.target.closest && e.target.closest('.try-ap')) return; if (!free(chosen)) chosen = 'AP-204'; put(chosen, at(e)); });
  gAps.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.try-ap'); if (!g) return; var id = g.getAttribute('data-ap'), st = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!free(id)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chosen = id; draw(); return; } if (!st) return; e.preventDefault(); chosen = id; put(id, [pos[id][0] + st[0], pos[id][1] + st[1]]); });
  root.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-go]'); if (!b) return; var g = b.getAttribute('data-go'); if (g === 'reset') again(); else set(g === 'down'); });

  Object.keys(START).forEach(function (id) { pos[id] = START[id].slice(); layer(id); });
  merge(); var first = [share(0, 0, 72, D), share(0, 0, 36, D)];
  mode(); paint(); read(); root.classList.add('ready');
  if ('ResizeObserver' in window) { var was = 0; new ResizeObserver(function (r) { var w = Math.round(r[0].contentRect.width); if (w && w !== was) { was = w; draw(); } }).observe(canvas.parentNode); } else window.addEventListener('resize', draw);
  if ('MutationObserver' in window) new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
