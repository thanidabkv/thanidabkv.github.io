/* The Archive as a building: one floor per category, one room per project.
   Built from the #index list already on the page (which stays as the no-JavaScript fallback).
   Pick a floor from the section drawing; its plan draws itself in. Hover a room to look inside, click to walk in.
   Wide screens get a long corridor with rooms on both sides; phones get the same plan stood on end. */
(function(){
  var host = document.getElementById('plan-host'), list = document.getElementById('index');
  if (!host || !list) return;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function txt(el){ return el ? el.textContent.trim() : ''; }

  var FLOORS = ['Brand Work', 'Spatial Design', 'Photography', 'Mindfulness', 'Coursework'];
  var all = [].map.call(list.querySelectorAll('li'), function(li){
    var a = li.querySelector('a'), img = li.querySelector('img'), id = a.getAttribute('href').split('#')[1];
    return { c: li.dataset.c, href: a.getAttribute('href'), title: txt(li.querySelector('.t')), year: txt(li.querySelector('.y')),
             img: img ? 'images/thumbs/' + id + '.jpg' : '', pos: img ? img.style.objectPosition : '', code: img ? '' : txt(li.querySelector('.fr')) };
  });
  var byFloor = FLOORS.map(function(f){ return all.filter(function(p){ return p.c === f; }); });
  document.documentElement.classList.add('has-plan');

  var NS = 'http://www.w3.org/2000/svg';
  host.innerHTML =
      '<div class="floors" role="tablist" aria-label="Floors">' + FLOORS.map(function(f, i){ return { f: f, i: i }; }).reverse().map(function(o){
        return '<button type="button" role="tab" data-f="' + o.i + '" aria-selected="false"><span class="lv">L' + (o.i + 1) + '</span><span class="nm">' + esc(o.f) + '</span><span class="ct">' + byFloor[o.i].length + '</span><span class="here">◂ here</span></button>';
      }).join('') + '<span class="ground" aria-hidden="true">ground · entry</span></div>'
    + '<aside class="peek" aria-live="polite"></aside>'
    + '<div class="plan" id="plan"><svg aria-hidden="true"></svg><div class="rooms" role="tabpanel"></div></div>';
  var floorsEl = host.querySelector('.floors'), plan = host.querySelector('.plan'), svg = plan.querySelector('svg'), roomsEl = plan.querySelector('.rooms'), peek = host.querySelector('.peek');
  var sched = document.getElementById('plan-schedule');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var floor = 0, vertical = null;
  try { floor = Math.max(0, Math.min(FLOORS.length - 1, +(sessionStorage.getItem('tb-floor') || 0))); } catch (e) {}

  // room rectangles for n rooms, in plan units
  function geo(n, vert){
    var R = [], top = Math.ceil(n / 2), bot = n - top, i;
    if (!vert) {
      var g = { W: 1000, H: 720, rooms: R };
      for (i = 0; i < top; i++) R.push({ x: 40 + i * 920 / top, y: 40, w: 920 / top, h: 260, side: 'n' });
      for (i = 0; i < bot; i++) R.push({ x: 40 + i * 920 / bot, y: 360, w: 920 / bot, h: 240, side: 's' });
      return g;
    }
    var rows = top, span = rows * 150, gv = { W: 400, H: 20 + span + 130, rooms: R, Y1: 20 + span };
    for (i = 0; i < top; i++) R.push({ x: 20, y: 20 + i * span / top, w: 150, h: span / top, side: 'w' });
    for (i = 0; i < bot; i++) R.push({ x: 230, y: 20 + i * span / bot, w: 150, h: span / bot, side: 'e' });
    return gv;
  }

  function draw(){
    var P = byFloor[floor], vert = vertical, G = geo(P.length, vert), R = G.rooms, s = '', walls = [], doors = [];
    svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
    plan.style.aspectRatio = G.W + ' / ' + G.H;
    function door(r){ return Math.min(44, (r.side === 'n' || r.side === 's' ? r.w : r.h) * .34); }
    if (!vert) {
      walls.push(['outer', 'M40 300 L40 40 L960 40 L960 600 L40 600 L40 360']);
      R.forEach(function(r, k){ if (r.x > 41) walls.push(['inner', r.side === 'n' ? 'M' + r.x + ' 40 L' + r.x + ' 300' : 'M' + r.x + ' 360 L' + r.x + ' 600']); });
      [['n', 300], ['s', 360]].forEach(function(c){
        var d = 'M40 ' + c[1];
        R.filter(function(r){ return r.side === c[0]; }).forEach(function(r){ var g = door(r), g0 = r.x + r.w / 2 - g / 2; d += ' L' + g0 + ' ' + c[1] + ' M' + (g0 + g) + ' ' + c[1];
          doors.push(c[0] === 'n' ? 'M' + g0 + ' 300 L' + g0 + ' ' + (300 - g) + ' A' + g + ' ' + g + ' 0 0 1 ' + (g0 + g) + ' 300'
                                  : 'M' + g0 + ' 360 L' + g0 + ' ' + (360 + g) + ' A' + g + ' ' + g + ' 0 0 0 ' + (g0 + g) + ' 360'); });
        walls.push(['inner', d + ' L960 ' + c[1]]);
      });
      s += '<g class="annot"><path class="dim" d="M4 330 L32 330 M24 323 L32 330 L24 337"/><text x="2" y="316">in</text>'
         + '<g transform="translate(70,662)"><path class="dim" d="M0 0 L200 0 M0 -6 L0 6 M100 -6 L100 6 M200 -6 L200 6"/><rect x="0" y="-3" width="100" height="6" class="fill"/><text x="-3" y="26">0</text><text x="95" y="26">5</text><text x="186" y="26">10 m</text></g>'
         + '<g transform="translate(330,662)"><circle class="dim" r="18"/><path d="M0 -14 L7 8 L0 3 L-7 8 Z" class="fill"/><text x="-5" y="-24">N</text></g>'
         + tblock(600, 628, 360) + '</g>';
    } else {
      var Y1 = G.Y1;
      walls.push(['outer', 'M170 ' + Y1 + ' L20 ' + Y1 + ' L20 20 L380 20 L380 ' + Y1 + ' L230 ' + Y1]);
      R.forEach(function(r){ if (r.y > 21) walls.push(['inner', r.side === 'w' ? 'M20 ' + r.y + ' L170 ' + r.y : 'M230 ' + r.y + ' L380 ' + r.y]); });
      [['w', 170], ['e', 230]].forEach(function(c){
        var d = 'M' + c[1] + ' 20';
        R.filter(function(r){ return r.side === c[0]; }).forEach(function(r){ var g = door(r), g0 = r.y + r.h - g - 12; d += ' L' + c[1] + ' ' + g0 + ' M' + c[1] + ' ' + (g0 + g);
          doors.push(c[0] === 'w' ? 'M170 ' + g0 + ' L' + (170 - g) + ' ' + g0 + ' A' + g + ' ' + g + ' 0 0 0 170 ' + (g0 + g)
                                  : 'M230 ' + g0 + ' L' + (230 + g) + ' ' + g0 + ' A' + g + ' ' + g + ' 0 0 1 230 ' + (g0 + g)); });
        walls.push(['inner', d + ' L' + c[1] + ' ' + Y1]);
      });
      s += '<g class="annot"><path class="dim" d="M200 ' + (Y1 + 34) + ' L200 ' + (Y1 + 6) + ' M193 ' + (Y1 + 14) + ' L200 ' + (Y1 + 6) + ' L207 ' + (Y1 + 14) + '"/><text x="212" y="' + (Y1 + 30) + '">in</text>'
         + tblock(20, Y1 + 48, 360) + '</g>';
    }
    s = walls.map(function(w){ return '<path class="wall ' + w[0] + '" d="' + w[1] + '"/>'; }).join('') + doors.map(function(d){ return '<path class="door" d="' + d + '"/>'; }).join('') + s;
    svg.innerHTML = s;

    roomsEl.innerHTML = P.map(function(p, k){
      var r = R[k], no = (floor + 1) * 100 + k + 1;
      return '<a class="rm side-' + r.side + (p.img ? '' : ' noimg') + '" href="' + p.href + '" data-k="' + k + '" style="left:' + (r.x / G.W * 100) + '%;top:' + (r.y / G.H * 100) + '%;width:' + (r.w / G.W * 100) + '%;height:' + (r.h / G.H * 100) + '%;--d:' + (0.5 + k * .05) + 's">'
        + (p.img ? '<img src="' + p.img + '" alt="" loading="lazy" style="object-position:' + p.pos + '">' : '<span class="code">' + esc(p.code) + '</span>')
        + '<span class="lbl"><span class="no">' + no + '</span><span class="nm">' + esc(p.title) + '</span>' + (p.year ? '<span class="yr">' + esc(p.year) + '</span>' : '') + '</span></a>';
    }).join('');

    if (!reduce) {
      svg.querySelectorAll('.wall,.door').forEach(function(el, i){
        var L = el.getTotalLength(); el.style.transition = 'none'; el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
        el.getBoundingClientRect();
        el.style.transition = 'stroke-dashoffset ' + (el.classList.contains('outer') ? 1.2 : .7) + 's cubic-bezier(.6,0,.3,1) ' + (el.classList.contains('door') ? .7 + i * .02 : i * .03) + 's';
        el.style.strokeDashoffset = 0;
      });
      plan.classList.remove('drawn'); plan.getBoundingClientRect(); plan.classList.add('drawn');
    } else plan.classList.add('drawn', 'still');

    floorsEl.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-selected', +b.dataset.f === floor ? 'true' : 'false'); });
    if (sched) sched.innerHTML = '<h3>Room schedule <span class="hand">level ' + (floor + 1) + '</span></h3><table><thead><tr><th>Room</th><th>Project</th><th>Year</th></tr></thead><tbody>'
      + P.map(function(p, k){ return '<tr data-k="' + k + '"><td class="no">' + ((floor + 1) * 100 + k + 1) + '</td><td><a href="' + p.href + '">' + esc(p.title) + '</a></td><td>' + esc(p.year || '—') + '</td></tr>'; }).join('') + '</tbody></table>';
    idle();
  }
  function tblock(x, y, w){
    return '<g class="tblk" transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="64"/><path d="M' + (w - 70) + ' 0 L' + (w - 70) + ' 64 M0 30 L' + (w - 70) + ' 30"/>'
      + '<text class="big" x="12" y="22">The Archive, Level ' + (floor + 1) + ': ' + esc(FLOORS[floor]) + '</text>'
      + '<text x="12" y="52">drawn by T. Boonkangvan · not to scale</text>'
      + '<text class="big" x="' + (w - 58) + '" y="40">A-' + (floor + 1) + '01</text></g>';
  }

  function idle(){
    var n = byFloor[floor].length;
    peek.className = 'peek empty';
    peek.innerHTML = '<span class="hand">level ' + (floor + 1) + '</span><h3>' + esc(FLOORS[floor]) + '</h3><p>' + n + ' room' + (n > 1 ? 's' : '') + ' off one corridor. ' + (fine ? 'Hover a room to look inside, click to walk in.' : 'Tap a room to walk in.') + '</p>';
  }
  function look(k){
    var p = byFloor[floor][k];
    roomsEl.querySelectorAll('.rm').forEach(function(a){ a.classList.toggle('on', +a.dataset.k === k); });
    if (sched) sched.querySelectorAll('tr').forEach(function(tr){ tr.classList.toggle('on', +tr.dataset.k === k); });
    if (!p) { idle(); return; }
    peek.className = 'peek';
    peek.innerHTML = (p.img ? '<div class="pic"><img src="' + p.img + '" alt="" style="object-position:' + p.pos + '"></div>' : '<div class="pic code">' + esc(p.code) + '</div>')
      + '<span class="hand">room ' + ((floor + 1) * 100 + k + 1) + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.c) + (p.year ? ' · ' + esc(p.year) : '') + '</p><a href="' + p.href + '">Walk in <span aria-hidden="true">→</span></a>';
  }

  // stand the plan on end when a row of rooms would get too narrow to read
  function wantVert(){ return plan.clientWidth * .92 / Math.ceil(byFloor[floor].length / 2) < 125; }
  function layout(){ var v = wantVert(); if (v !== vertical) { vertical = v; draw(); } }
  floorsEl.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b || +b.dataset.f === floor) return;
    floor = +b.dataset.f; try { sessionStorage.setItem('tb-floor', floor); } catch (er) {} vertical = wantVert(); draw();
  });
  roomsEl.addEventListener('mouseover', function(e){ var a = e.target.closest('.rm'); if (a) look(+a.dataset.k); });
  roomsEl.addEventListener('focusin', function(e){ var a = e.target.closest('.rm'); if (a) look(+a.dataset.k); });
  plan.addEventListener('mouseleave', function(){ look(-1); });
  if (sched) sched.addEventListener('mouseover', function(e){ var tr = e.target.closest('tr[data-k]'); if (tr) look(+tr.dataset.k); });

  // the archive tab starts hidden, so lay out once it has a size
  function check(){ if (plan.clientWidth) layout(); }
  addEventListener('resize', check);
  if ('ResizeObserver' in window) new ResizeObserver(check).observe(host); else setInterval(check, 500);
  check();
})();
