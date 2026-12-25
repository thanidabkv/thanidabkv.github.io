/* The door at the end of Work: an exploded axonometric of the Archive building.
   Scroll and the five floors pull apart, each showing its plan (one room per project).
   Scroll to the very end and you walk into the Archive tab.
   Floors and room counts come from the #index list, like plan.js. Colours come from the CSS variables. */
(function(){
  var sec = document.getElementById('door'), cv = document.getElementById('door-axo'), list = document.getElementById('index');
  if (!sec || !cv || !list || !cv.getContext) return;
  var ctx = cv.getContext('2d'), note = document.getElementById('door-note');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NAMES = ['Brand Work', 'Spatial Design', 'Photography', 'Mindfulness', 'Coursework'];
  var FLOORS = NAMES.map(function(n){ return [n, list.querySelectorAll('li[data-c="' + n + '"]').length]; });

  var W = 10, D = 5, T = 0.32, STOREY = 1.7, GAP = 3.1, C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  var HAND = '"Nanum Pen Script", "Architects Daughter", cursive';
  var lastKey = '', shown = 0, col = {};
  var cnt = document.getElementById('door-count'); if (cnt) cnt.textContent = list.querySelectorAll('li[data-c]').length;

  function clamp(v, a, b){ return Math.min(b, Math.max(a, v)); }
  function readColours(){
    var cs = getComputedStyle(sec);
    ['paper', 'paper-2', 'ink', 'muted', 'celadon', 'glaze'].forEach(function(k){ col[k] = cs.getPropertyValue('--' + k).trim(); });
  }
  // isometric, 30°/30°: verticals stay vertical
  function P(x, y, z){ return [(x - z) * C30, -(x + z) * S30 - y]; }
  function floorY(i, e){ return i * (STOREY + GAP * e); }
  // deterministic wobble so lines look drawn, not printed
  function rnd(a, b){ var s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s) - .5; }
  function line(a, b, over){
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, o = over == null ? 3 : over;
    var mx = (a[0] + b[0]) / 2 - uy * rnd(a[0], b[1]) * 1.6, my = (a[1] + b[1]) / 2 + ux * rnd(a[0], b[1]) * 1.6;
    ctx.beginPath(); ctx.moveTo(a[0] - ux * o, a[1] - uy * o); ctx.quadraticCurveTo(mx, my, b[0] + ux * o, b[1] + uy * o); ctx.stroke();
  }
  function poly(pts, fill, alpha){
    ctx.beginPath(); pts.forEach(function(p, i){ i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath();
    ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = 1;
  }

  function draw(e){
    var dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // scale for the fully exploded building; labels get a fixed strip on the right
    var narrow = w < 560, labelPx = narrow ? 150 : 250;
    var bx0 = P(0, 0, D)[0], labelU = P(W + 1.3, 0, D * .5)[0], spanU = labelU - bx0;
    var spanY = (W + D) * S30 + floorY(4, 1) + T + 1.5;
    var s = Math.min((w - 40 - labelPx) / spanU, h / spanY);
    var slack = Math.max(0, w - 40 - labelPx - spanU * s);
    var top = floorY(4, e) + T, cy = -((W + D) * S30 + top) / 2;
    var ox = 8 + slack / 2 - bx0 * s, oy = h * .5 - cy * s;
    function Q(x, y, z){ var p = P(x, y, z); return [ox + p[0] * s, oy + p[1] * s]; }

    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // ground line and hatch
    ctx.strokeStyle = col.muted; ctx.lineWidth = 1;
    var g0 = Q(-1.2, 0, -.8), g1 = Q(W + 1.6, 0, -.8);
    line(g0, g1, 0);
    for (var k = 0; k < 9; k++){ var a = Q(-.6 + k * 1.3, 0, -.8); line(a, [a[0] - 8, a[1] + 8], 0); }
    ctx.font = '500 11px "Hanken Grotesk", sans-serif'; ctx.fillStyle = col.muted;
    ctx.fillText('GROUND · ENTRY', g1[0] + 8, g1[1] + 4);

    // dashed guides between floors once they pull apart
    if (e > .05){
      ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = col.celadon; ctx.globalAlpha = Math.min(.6, e); ctx.lineWidth = 1;
      [[0, 0], [W, 0], [0, D]].forEach(function(c){ var p0 = Q(c[0], T, c[1]), p1 = Q(c[0], floorY(4, e), c[1]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); });
      ctx.restore();
    }

    FLOORS.forEach(function(fl, i){
      var y0 = floorY(i, e), y1 = y0 + T, n = fl[1];
      var front = [Q(0, y0, 0), Q(W, y0, 0), Q(W, y1, 0), Q(0, y1, 0)];
      var left = [Q(0, y0, 0), Q(0, y0, D), Q(0, y1, D), Q(0, y1, 0)];
      var topF = [Q(0, y1, 0), Q(W, y1, 0), Q(W, y1, D), Q(0, y1, D)];
      poly(front, col['paper-2']); poly(left, col['paper-2']); poly(left, col.glaze, .35); poly(topF, col.paper);

      // a corridor down the middle, rooms on both sides (same layout idea as plan.js)
      var na = Math.ceil(n / 2), nb = n - na, c0 = D * .42, c1 = D * .58, num = 0;
      ctx.textAlign = 'center';
      function room(x0, x1, z0, z1){
        num++;
        var m = Q((x0 + x1) / 2, y1, (z0 + z1) / 2);
        ctx.font = '500 ' + Math.max(8, s * .32) + 'px "Hanken Grotesk", sans-serif'; ctx.fillStyle = col.muted;
        ctx.fillText(String((i + 1) * 100 + num), m[0], m[1] + 3);
      }
      for (var r = 0; r < na; r++) room(W * r / na, W * (r + 1) / na, 0, c0);
      for (r = 0; r < nb; r++) room(W * r / nb, W * (r + 1) / nb, c1, D);
      ctx.textAlign = 'left';

      ctx.strokeStyle = col.ink; ctx.lineWidth = 1.4;
      [[front[0], front[1]], [front[1], front[2]], [front[2], front[3]], [front[3], front[0]], [left[1], left[2]], [left[0], left[1]], [topF[1], topF[2]], [topF[2], topF[3]], [topF[3], topF[0]]].forEach(function(sg){ line(sg[0], sg[1]); });
      ctx.lineWidth = .9; ctx.strokeStyle = col.muted;
      line(Q(0, y1, c0), Q(W, y1, c0), 1.5); line(Q(0, y1, c1), Q(W, y1, c1), 1.5);
      for (r = 1; r < na; r++) line(Q(W * r / na, y1, 0), Q(W * r / na, y1, c0), 1);
      for (r = 1; r < nb; r++) line(Q(W * r / nb, y1, c1), Q(W * r / nb, y1, D), 1);
      var dc = Q(0, y1, c0); ctx.beginPath(); ctx.arc(dc[0], dc[1], s * .45, -Math.PI * .35, Math.PI * .12); ctx.stroke();

      // leader and hand-lettered label
      var anchor = Q(W, y1, D * .5), lx = Q(W + 1.3, y1, D * .5)[0] + 24;
      ctx.fillStyle = col.muted; ctx.beginPath(); ctx.arc(anchor[0], anchor[1], 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col.muted; ctx.lineWidth = 1; line(anchor, [lx - 6, anchor[1]], 0);
      var txt = 'L' + (i + 1) + '  ' + fl[0];
      ctx.font = '400 22px ' + HAND; ctx.fillStyle = col.ink; ctx.fillText(txt, lx, anchor[1] + 6);
      if (!narrow){
        var tw = ctx.measureText(txt).width;
        ctx.font = '500 11px "Hanken Grotesk", sans-serif'; ctx.fillStyle = col.muted;
        ctx.fillText(n + ' ROOM' + (n === 1 ? '' : 'S'), lx + tw + 10, anchor[1] + 5);
      }
    });

    // north arrow
    var na0 = [34, h - 40]; ctx.strokeStyle = col.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(na0[0], na0[1], 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(na0[0] - 5, na0[1] + 6); ctx.lineTo(na0[0] + 3, na0[1] - 10); ctx.lineTo(na0[0] + 4, na0[1] + 4); ctx.closePath(); ctx.fillStyle = col.ink; ctx.fill();
    ctx.font = '400 22px ' + HAND; ctx.fillText('N', na0[0] + 20, na0[1] - 6);
  }

  function progress(){ var r = sec.getBoundingClientRect(), span = r.height - innerHeight; return span <= 0 ? 0 : clamp(-r.top / span, 0, 1); }

  // only run while the door is on screen
  var on = false, raf = 0;
  function frame(){
    raf = 0;
    if (!on || sec.hidden) return;
    var p = progress(), e = reduce ? (p > .3 ? 1 : 0) : clamp((p - .05) / .65, 0, 1);
    e = e * e * (3 - 2 * e);
    shown += (e - shown) * (reduce ? 1 : .2);
    var key = shown.toFixed(4) + '|' + cv.clientWidth + 'x' + cv.clientHeight + '|' + col.paper;
    if (key !== lastKey){ lastKey = key; draw(shown); }
    if (note) note.textContent = p < .04 ? 'scroll ↓' : shown < .95 ? 'pulling the floors apart…' : 'keep scrolling to walk in ↓';
    raf = requestAnimationFrame(frame);
  }
  function wake(){ if (!raf && on) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(function(es){ on = es[0].isIntersecting; if (on) readColours(); wake(); }).observe(sec);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(){ readColours(); lastKey = ''; });
  if (document.fonts) document.fonts.ready.then(function(){ lastKey = ''; });

  // Walk into the Archive once the reader scrolls down to the very end.
  // Armed only after they've been inside the section, so a reload at the bottom doesn't jump.
  var fade = document.getElementById('door-fade'), armed = false, going = false, lastY = scrollY;
  addEventListener('scroll', function(){
    var down = scrollY > lastY; lastY = scrollY;
    if (sec.hidden) { armed = false; return; }
    var p = progress();
    if (p > .02 && p < .97) armed = true;
    if (!armed || going || !down || p < .999) return;
    going = true; armed = false;
    function go(){
      // the tab script listens for hashchange and shows the Archive from its top
      location.hash = '#archive';
      setTimeout(function(){ fade.classList.remove('on'); going = false; }, 60);
    }
    if (reduce || !fade) { go(); return; }
    fade.classList.add('on');
    setTimeout(go, 420);
  }, { passive: true });
})();
