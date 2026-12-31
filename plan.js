/* The Archive as a building: one floor per category, one room per project, every floor stacked so you scroll through it.
   Built from the #index list already on the page (which stays as the no-JavaScript fallback).
   Each floor's plan draws itself in when it scrolls into view, with its room schedule beside it.
   The little section drawing of the building stays pinned on the side and marks the floor you're on; click a floor to go there.
   Wide plans get a long corridor with rooms on both sides; narrow ones stand the same plan on end. */
(function(){
  var host = document.getElementById('plan-host'), list = document.getElementById('index');
  if (!host || !list) return;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function txt(el){ return el ? el.textContent.trim() : ''; }

  var FLOORS = ['Brand Work', 'Spatial Design', 'Photography', 'Mindfulness', 'Coursework'];
  var all = [].map.call(list.querySelectorAll('li'), function(li){
    var a = li.querySelector('a'), img = li.querySelector('img'), id = a.getAttribute('href').split(/[=#]/)[1];
    return { c: li.dataset.c, href: a.getAttribute('href'), title: txt(li.querySelector('.t')), year: txt(li.querySelector('.y')),
             img: img ? 'images/thumbs/' + id + '.jpg' : '', pos: img ? img.style.objectPosition : '', code: img ? '' : txt(li.querySelector('.fr')) };
  });
  var byFloor = FLOORS.map(function(f){ return all.filter(function(p){ return p.c === f; }); });
  document.documentElement.classList.add('has-plan');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function no(f, k){ return (f + 1) * 100 + k + 1; }

  host.innerHTML =
      '<nav class="floors" aria-label="Floors">' + FLOORS.map(function(f, i){ return i; }).reverse().map(function(i){
        return '<a href="#level-' + (i + 1) + '" data-f="' + i + '"><span class="lv">L' + (i + 1) + '</span><span class="nm">' + esc(FLOORS[i]) + '</span><span class="ct">' + byFloor[i].length + '</span><span class="here">◂ here</span></a>';
      }).join('') + '<span class="ground" aria-hidden="true">ground · entry</span></nav>'
    + '<div class="levels">' + FLOORS.map(function(f, i){
        var n = byFloor[i].length;
        return '<section class="level" id="level-' + (i + 1) + '" data-f="' + i + '" aria-labelledby="lv-h-' + i + '">'
          + '<header class="lv-head"><span class="hand">level ' + (i + 1) + '</span><h3 id="lv-h-' + i + '">' + esc(f) + '</h3><span class="mono">' + n + ' room' + (n > 1 ? 's' : '') + '</span></header>'
          + '<div class="lv-body"><div class="plan"><svg aria-hidden="true"></svg><div class="rooms"></div></div>'
          + '<div class="key"><span class="key-h">Room schedule</span><ol>' + byFloor[i].map(function(p, k){
              return '<li data-k="' + k + '"><a href="' + p.href + '"><span class="no">' + no(i, k) + '</span><span class="nm">' + esc(p.title) + '</span><span class="yr">' + esc(p.year || '') + '</span></a></li>';
            }).join('') + '</ol></div></div></section>';
      }).join('') + '</div>';

  var nav = host.querySelector('.floors');
  var L = [].map.call(host.querySelectorAll('.level'), function(el){
    return { f: +el.dataset.f, el: el, plan: el.querySelector('.plan'), svg: el.querySelector('svg'), rooms: el.querySelector('.rooms'), key: el.querySelector('.key'), vertical: null, seen: false };
  });

  // room rectangles for n rooms, in plan units
  function geo(n, vert){
    var R = [], top = Math.ceil(n / 2), bot = n - top, i;
    if (!vert && n > 8) {
      // an L-shaped building: a hall of 4 + 4, and a wing off the bottom right reached by a side passage
      var rest = n - 8, wc = Math.ceil(rest / 2), wb = rest - wc, X0 = 900 - wc * 215;
      for (i = 0; i < 4; i++) R.push({ x: 40 + i * 230, y: 40, w: 230, h: 260, side: 'n' });
      for (i = 0; i < 4; i++) R.push({ x: 40 + i * 215, y: 360, w: 215, h: 240, side: 's' });
      for (i = 0; i < wc; i++) R.push({ x: X0 + i * 215, y: 600, w: 215, h: 240, side: 'n', wing: 1 });
      for (i = 0; i < wb; i++) R.push({ x: X0 + i * (960 - X0) / wb, y: 900, w: (960 - X0) / wb, h: 240, side: 's', wing: 2 });
      return { W: 1000, H: 1180, rooms: R, X0: X0 };
    }
    if (!vert) {
      for (i = 0; i < top; i++) R.push({ x: 40 + i * 920 / top, y: 40, w: 920 / top, h: 260, side: 'n' });
      for (i = 0; i < bot; i++) R.push({ x: 40 + i * 920 / bot, y: 360, w: 920 / bot, h: 240, side: 's' });
      return { W: 1000, H: 720, rooms: R };
    }
    var span = top * 150;
    for (i = 0; i < top; i++) R.push({ x: 20, y: 20 + i * span / top, w: 150, h: span / top, side: 'w' });
    for (i = 0; i < bot; i++) R.push({ x: 230, y: 20 + i * span / bot, w: 150, h: span / bot, side: 'e' });
    return { W: 400, H: 20 + span + 130, rooms: R, Y1: 20 + span };
  }
  /* a door in plan: the leaf starts shut across its opening (hinge to latch) and swings --rot degrees open along the dashed arc */
  function leaf(hx, hy, cx, cy, rot, arc){ return { hx: hx, hy: hy, cx: cx, cy: cy, rot: rot, arc: arc }; }
  function tblock(f, x, y, w){
    /* a narrow sheet (the floor with a wing) gets a tall title block, so nothing runs out of its box */
    if (w < 300) return '<g class="tblk" transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="132"/><path d="M0 56 L' + w + ' 56 M0 100 L' + w + ' 100"/>'
      + '<text class="big" x="12" y="24">The Archive</text>'
      + '<text class="big" x="12" y="46">Level ' + (f + 1) + ': ' + esc(FLOORS[f]) + '</text>'
      + '<text x="12" y="74">drawn by T. Boonkangvan</text><text x="12" y="92">not to scale</text>'
      + '<text x="12" y="121">sheet</text><text class="big" x="' + (w - 12) + '" y="122" text-anchor="end">A-' + (f + 1) + '01</text></g>';
    return '<g class="tblk" transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="64"/><path d="M' + (w - 70) + ' 0 L' + (w - 70) + ' 64 M0 30 L' + (w - 70) + ' 30"/>'
      + '<text class="big" x="12" y="22">The Archive, Level ' + (f + 1) + ': ' + esc(FLOORS[f]) + '</text>'
      + '<text x="12" y="52">drawn by T. Boonkangvan · not to scale</text>'
      + '<text class="big" x="' + (w - 58) + '" y="40">A-' + (f + 1) + '01</text></g>';
  }

  function draw(lv){
    var f = lv.f, P = byFloor[f], vert = lv.vertical, G = geo(P.length, vert), R = G.rooms, s = '', walls = [], doors = [];
    lv.svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
    lv.plan.style.aspectRatio = G.W + ' / ' + G.H;
    lv.el.classList.toggle('tall', vert);
    function door(r){ return Math.min(44, (r.side === 'n' || r.side === 's' ? r.w : r.h) * .34); }
    if (G.X0) {
      var X0 = G.X0;
      walls.push(['outer', 'M40 300 L40 40 L960 40 L960 1140 L' + X0 + ' 1140 L' + X0 + ' 600 L40 600 L40 360']);
      // a corridor wall at height y, from x a to x b, with a door gap for each room in rs; up = the door swings up into the room
      function run(y, a, b, rs, up){
        var d = 'M' + a + ' ' + y;
        rs.forEach(function(r){ var g = door(r), g0 = r.x + r.w / 2 - g / 2; d += ' L' + g0 + ' ' + y + ' M' + (g0 + g) + ' ' + y;
          doors.push(up ? leaf(g0, y, g0 + g, y, -90, 'M' + g0 + ' ' + (y - g) + ' A' + g + ' ' + g + ' 0 0 1 ' + (g0 + g) + ' ' + y)
                        : leaf(g0, y, g0 + g, y, 90, 'M' + g0 + ' ' + (y + g) + ' A' + g + ' ' + g + ' 0 0 0 ' + (g0 + g) + ' ' + y)); });
        walls.push(['inner', d + ' L' + b + ' ' + y]);
      }
      var hallN = R.slice(0, 4), hallS = R.slice(4, 8), wN = R.filter(function(r){ return r.wing === 1; }), wS = R.filter(function(r){ return r.wing === 2; });
      hallN.forEach(function(r){ if (r.x > 41) walls.push(['inner', 'M' + r.x + ' 40 L' + r.x + ' 300']); });
      hallS.forEach(function(r){ if (r.x > 41) walls.push(['inner', 'M' + r.x + ' 360 L' + r.x + ' 600']); });
      wN.forEach(function(r){ if (r.x > X0 + 1) walls.push(['inner', 'M' + r.x + ' 600 L' + r.x + ' 840']); });
      wS.forEach(function(r){ if (r.x > X0 + 1) walls.push(['inner', 'M' + r.x + ' 900 L' + r.x + ' 1140']); });
      run(300, 40, 960, hallN, true);
      run(360, 40, 900, hallS, false);
      walls.push(['inner', 'M' + X0 + ' 600 L900 600 M900 360 L900 840']);
      run(840, X0, 900, wN, true);
      run(900, X0, 960, wS, false);
      s += '<g class="annot"><path class="dim" d="M4 330 L32 330 M24 323 L32 330 L24 337"/><text x="2" y="316">in</text>'
         + '<path class="dim" d="M930 420 L930 800 M923 790 L930 800 L937 790"/>'
         + '<g transform="translate(70,700)"><path class="dim" d="M0 0 L200 0 M0 -6 L0 6 M100 -6 L100 6 M200 -6 L200 6"/><rect x="0" y="-3" width="100" height="6" class="fill"/><text x="-3" y="26">0</text><text x="95" y="26">5</text><text x="186" y="26">10 m</text></g>'
         + '<g transform="translate(' + Math.min(330, X0 - 50) + ',700)"><circle class="dim" r="18"/><path d="M0 -14 L7 8 L0 3 L-7 8 Z" class="fill"/><text x="-5" y="-24">N</text></g>'
         + tblock(f, 40, 1000, Math.min(360, X0 - 64)) + '</g>';
    } else if (!vert) {
      walls.push(['outer', 'M40 300 L40 40 L960 40 L960 600 L40 600 L40 360']);
      R.forEach(function(r){ if (r.x > 41) walls.push(['inner', r.side === 'n' ? 'M' + r.x + ' 40 L' + r.x + ' 300' : 'M' + r.x + ' 360 L' + r.x + ' 600']); });
      [['n', 300], ['s', 360]].forEach(function(c){
        var d = 'M40 ' + c[1];
        R.filter(function(r){ return r.side === c[0]; }).forEach(function(r){ var g = door(r), g0 = r.x + r.w / 2 - g / 2; d += ' L' + g0 + ' ' + c[1] + ' M' + (g0 + g) + ' ' + c[1];
          doors.push(c[0] === 'n' ? leaf(g0, 300, g0 + g, 300, -90, 'M' + g0 + ' ' + (300 - g) + ' A' + g + ' ' + g + ' 0 0 1 ' + (g0 + g) + ' 300')
                                  : leaf(g0, 360, g0 + g, 360, 90, 'M' + g0 + ' ' + (360 + g) + ' A' + g + ' ' + g + ' 0 0 0 ' + (g0 + g) + ' 360')); });
        walls.push(['inner', d + ' L960 ' + c[1]]);
      });
      s += '<g class="annot"><path class="dim" d="M4 330 L32 330 M24 323 L32 330 L24 337"/><text x="2" y="316">in</text>'
         + '<g transform="translate(70,662)"><path class="dim" d="M0 0 L200 0 M0 -6 L0 6 M100 -6 L100 6 M200 -6 L200 6"/><rect x="0" y="-3" width="100" height="6" class="fill"/><text x="-3" y="26">0</text><text x="95" y="26">5</text><text x="186" y="26">10 m</text></g>'
         + '<g transform="translate(330,662)"><circle class="dim" r="18"/><path d="M0 -14 L7 8 L0 3 L-7 8 Z" class="fill"/><text x="-5" y="-24">N</text></g>'
         + tblock(f, 600, 628, 360) + '</g>';
    } else {
      var Y1 = G.Y1;
      walls.push(['outer', 'M170 ' + Y1 + ' L20 ' + Y1 + ' L20 20 L380 20 L380 ' + Y1 + ' L230 ' + Y1]);
      R.forEach(function(r){ if (r.y > 21) walls.push(['inner', r.side === 'w' ? 'M20 ' + r.y + ' L170 ' + r.y : 'M230 ' + r.y + ' L380 ' + r.y]); });
      [['w', 170], ['e', 230]].forEach(function(c){
        var d = 'M' + c[1] + ' 20';
        R.filter(function(r){ return r.side === c[0]; }).forEach(function(r){ var g = door(r), g0 = r.y + r.h - g - 12; d += ' L' + c[1] + ' ' + g0 + ' M' + c[1] + ' ' + (g0 + g);
          doors.push(c[0] === 'w' ? leaf(170, g0, 170, g0 + g, 90, 'M' + (170 - g) + ' ' + g0 + ' A' + g + ' ' + g + ' 0 0 0 170 ' + (g0 + g))
                                  : leaf(230, g0, 230, g0 + g, -90, 'M' + (230 + g) + ' ' + g0 + ' A' + g + ' ' + g + ' 0 0 1 230 ' + (g0 + g))); });
        walls.push(['inner', d + ' L' + c[1] + ' ' + Y1]);
      });
      s += '<g class="annot"><path class="dim" d="M200 ' + (Y1 + 34) + ' L200 ' + (Y1 + 6) + ' M193 ' + (Y1 + 14) + ' L200 ' + (Y1 + 6) + ' L207 ' + (Y1 + 14) + '"/><text x="212" y="' + (Y1 + 30) + '">in</text>'
         + tblock(f, 20, Y1 + 48, 360) + '</g>';
    }
    lv.svg.innerHTML = walls.map(function(w){ return '<path class="wall ' + w[0] + '" d="' + w[1] + '"/>'; }).join('') + doors.map(function(d, k){ return '<path class="door swing" d="' + d.arc + '"/><path class="door leaf" data-k="' + k + '" d="M' + d.hx + ' ' + d.hy + ' L' + d.cx + ' ' + d.cy + '" style="transform-origin:' + d.hx + 'px ' + d.hy + 'px;--rot:' + d.rot + 'deg"/>'; }).join('') + s;

    // rooms are pictures for the mouse; the schedule beside them is the list a keyboard or screen reader uses
    lv.rooms.innerHTML = P.map(function(p, k){
      var r = R[k];
      return '<a class="rm side-' + r.side + (p.img ? '' : ' noimg') + '" href="' + p.href + '" data-k="' + k + '" data-door="' + ((door(r) + (r.side === 'w' || r.side === 'e' ? 12 : 0) + 6) / r.h).toFixed(3) + '" tabindex="-1" aria-hidden="true" style="left:' + (r.x / G.W * 100) + '%;top:' + (r.y / G.H * 100) + '%;width:' + (r.w / G.W * 100) + '%;height:' + (r.h / G.H * 100) + '%;--d:' + (0.5 + k * .05) + 's">'
        + (p.img ? '<img src="' + p.img + '" alt="" loading="lazy" style="object-position:' + p.pos + '">' : '<span class="code">' + esc(p.code) + '</span>')
        + '<span class="lbl"><span class="no">' + no(f, k) + '</span><span class="nm">' + esc(p.title) + '</span>' + (p.year ? '<span class="yr">' + esc(p.year) + '</span>' : '') + '</span></a>';
    }).join('');
    if (lv.seen) animate(lv, true);
    fit(lv);
  }

  // keep every room's label inside its walls: step the type (and padding) down until it fits
  function fit(lv){
    lv.rooms.querySelectorAll('.rm').forEach(function(a){
      var l = a.querySelector('.lbl'); if (!l) return;
      l.style.removeProperty('--fit'); l.style.padding = '';
      var room = a.clientHeight * (1 - (+a.dataset.door || 0)) - 10;   // leave room for the walls and the door swing
      if (room <= 0) return;
      var s = 1;
      while ((l.offsetHeight > room || l.scrollWidth > l.clientWidth + 1) && s > .56) {
        s -= .06; l.style.setProperty('--fit', s.toFixed(2)); l.style.padding = Math.max(4, Math.round(12 * s)) + 'px';
      }
    });
  }
  // walls draw in, then doors swing, then the labels fade up
  function animate(lv, instant){
    if (reduce || instant) { lv.plan.classList.add('drawn', 'still'); return; }
    lv.svg.querySelectorAll('.wall,.door.leaf').forEach(function(el, i){
      var Ln = el.getTotalLength(); el.style.transition = 'none'; el.style.strokeDasharray = Ln; el.style.strokeDashoffset = Ln;
      el.getBoundingClientRect();
      el.style.transition = 'stroke-dashoffset ' + (el.classList.contains('outer') ? 1.2 : .7) + 's cubic-bezier(.6,0,.3,1) ' + (el.classList.contains('door') ? .7 + i * .02 : i * .03) + 's' + (el.classList.contains('leaf') ? ', transform .45s cubic-bezier(.3,.8,.25,1)' : '');
      el.style.strokeDashoffset = 0;
    });
    lv.plan.classList.add('drawn');
  }

  function light(lv, k){
    lv.rooms.querySelectorAll('.rm').forEach(function(a){ a.classList.toggle('on', +a.dataset.k === k); });
    lv.key.querySelectorAll('li').forEach(function(li){ li.classList.toggle('on', +li.dataset.k === k); });
    lv.svg.querySelectorAll('.leaf').forEach(function(d){ d.classList.toggle('open', +d.dataset.k === k); });
  }
  L.forEach(function(lv){
    function pick(e){ var t = e.target.closest('[data-k]'); if (t) light(lv, +t.dataset.k); }
    lv.rooms.addEventListener('mouseover', pick); lv.key.addEventListener('mouseover', pick); lv.key.addEventListener('focusin', pick);
    lv.plan.addEventListener('mouseleave', function(){ light(lv, -1); }); lv.key.addEventListener('mouseleave', function(){ light(lv, -1); });
    // click a room: its door swings open first, then you walk in
    lv.rooms.addEventListener('click', function(e){
      var a = e.target.closest('.rm'); if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); light(lv, +a.dataset.k); a.classList.add('enter'); if (window.SND) SND.play('door');
      setTimeout(function(){ location.href = a.getAttribute('href'); }, 420);
    });
  });

  // stand a plan on end when a row of rooms would get too narrow to read
  function layout(){
    L.forEach(function(lv){
      var w = lv.plan.clientWidth; if (!w) return;
      var n = byFloor[lv.f].length, v = w * .92 / (n > 8 ? 4 : Math.ceil(n / 2)) < 88;   // only phones get the plan stood on end
      if (v !== lv.vertical) { lv.vertical = v; draw(lv); } else fit(lv);
    });
  }
  if (document.fonts) document.fonts.ready.then(function(){ L.forEach(fit); });
  addEventListener('resize', layout);
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(host); else setInterval(layout, 500);
  layout();

  if ('IntersectionObserver' in window) {
    // draw each floor the first time it comes into view
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){
      var lv = L[+e.target.dataset.f]; if (!e.isIntersecting || lv.seen || !lv.plan.clientWidth) return;
      layout(); lv.seen = true; animate(lv); io.unobserve(e.target);
    }); }, { threshold: .25 });
    L.forEach(function(lv){ io.observe(lv.el); });
    // the floor you're on, marked on the building drawing
    var here = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return; var f = e.target.dataset.f;
      nav.querySelectorAll('a').forEach(function(a){ if (a.dataset.f === f) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }); }, { rootMargin: '-45% 0px -50% 0px' });
    L.forEach(function(lv){ here.observe(lv.el); });
  } else L.forEach(function(lv){ lv.seen = true; animate(lv, true); });

  nav.addEventListener('click', function(e){
    var a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation(); if (window.SND) SND.play('floor', a.dataset.f);
    L[+a.dataset.f].el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
})();
