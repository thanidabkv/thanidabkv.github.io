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
    var a = li.querySelector('a'), img = li.querySelector('img'), id = a.getAttribute('href').split('#')[1];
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
  function tblock(f, x, y, w){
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
    if (!vert) {
      walls.push(['outer', 'M40 300 L40 40 L960 40 L960 600 L40 600 L40 360']);
      R.forEach(function(r){ if (r.x > 41) walls.push(['inner', r.side === 'n' ? 'M' + r.x + ' 40 L' + r.x + ' 300' : 'M' + r.x + ' 360 L' + r.x + ' 600']); });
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
         + tblock(f, 600, 628, 360) + '</g>';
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
         + tblock(f, 20, Y1 + 48, 360) + '</g>';
    }
    lv.svg.innerHTML = walls.map(function(w){ return '<path class="wall ' + w[0] + '" d="' + w[1] + '"/>'; }).join('') + doors.map(function(d){ return '<path class="door" d="' + d + '"/>'; }).join('') + s;

    // rooms are pictures for the mouse; the schedule beside them is the list a keyboard or screen reader uses
    lv.rooms.innerHTML = P.map(function(p, k){
      var r = R[k];
      return '<a class="rm side-' + r.side + (p.img ? '' : ' noimg') + '" href="' + p.href + '" data-k="' + k + '" tabindex="-1" aria-hidden="true" style="left:' + (r.x / G.W * 100) + '%;top:' + (r.y / G.H * 100) + '%;width:' + (r.w / G.W * 100) + '%;height:' + (r.h / G.H * 100) + '%;--d:' + (0.5 + k * .05) + 's">'
        + (p.img ? '<img src="' + p.img + '" alt="" loading="lazy" style="object-position:' + p.pos + '">' : '<span class="code">' + esc(p.code) + '</span>')
        + '<span class="lbl"><span class="no">' + no(f, k) + '</span><span class="nm">' + esc(p.title) + '</span>' + (p.year ? '<span class="yr">' + esc(p.year) + '</span>' : '') + '</span></a>';
    }).join('');
    if (lv.seen) animate(lv, true);
  }
  // walls draw in, then doors swing, then the labels fade up
  function animate(lv, instant){
    if (reduce || instant) { lv.plan.classList.add('drawn', 'still'); return; }
    lv.svg.querySelectorAll('.wall,.door').forEach(function(el, i){
      var Ln = el.getTotalLength(); el.style.transition = 'none'; el.style.strokeDasharray = Ln; el.style.strokeDashoffset = Ln;
      el.getBoundingClientRect();
      el.style.transition = 'stroke-dashoffset ' + (el.classList.contains('outer') ? 1.2 : .7) + 's cubic-bezier(.6,0,.3,1) ' + (el.classList.contains('door') ? .7 + i * .02 : i * .03) + 's';
      el.style.strokeDashoffset = 0;
    });
    lv.plan.classList.add('drawn');
  }

  function light(lv, k){
    lv.rooms.querySelectorAll('.rm').forEach(function(a){ a.classList.toggle('on', +a.dataset.k === k); });
    lv.key.querySelectorAll('li').forEach(function(li){ li.classList.toggle('on', +li.dataset.k === k); });
  }
  L.forEach(function(lv){
    function pick(e){ var t = e.target.closest('[data-k]'); if (t) light(lv, +t.dataset.k); }
    lv.rooms.addEventListener('mouseover', pick); lv.key.addEventListener('mouseover', pick); lv.key.addEventListener('focusin', pick);
    lv.plan.addEventListener('mouseleave', function(){ light(lv, -1); }); lv.key.addEventListener('mouseleave', function(){ light(lv, -1); });
  });

  // stand a plan on end when a row of rooms would get too narrow to read
  function layout(){
    L.forEach(function(lv){
      var w = lv.plan.clientWidth; if (!w) return;
      var v = w * .92 / Math.ceil(byFloor[lv.f].length / 2) < 125;
      if (v !== lv.vertical) { lv.vertical = v; draw(lv); }
    });
  }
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
    var a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation();
    L[+a.dataset.f].el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
})();
