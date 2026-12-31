/* Two small things on the Archive intro line ("Here you'll find my work in Brand Work, ..."):
   1. Hover prints: hover a floor name and a taped print pops up beside it, flipping through
      that floor's own project thumbnails like a flip book, with the project's name written under it.
      Mouse and trackpad only. With reduced motion it shows one still print.
   2. Ink ball: a small celadon ball drops into the line and bounces through it. Every grey word it
      hits gets inked. Inked words let it pass, so it works its way into the rest. When the line is
      done, or after 40 seconds, it drops away down the stairs. Not with reduced motion. */
(function(){
  var p = document.querySelector('.arch-rebus'), intro = p && p.closest('.arch-intro'), list = document.getElementById('index');
  if (!p || !intro) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function snd(n, a){ if (window.SND) SND.play(n, a); }

  var css = ''
    + '.arch-intro{position:relative}'
    + '.ap-print{position:absolute;left:0;top:0;z-index:6;width:clamp(150px,15vw,200px);padding:7px 7px 0;background:#F7F8F4;pointer-events:none;'
    + 'box-shadow:0 1px 0 rgba(20,27,24,.12),0 14px 28px -12px rgba(20,27,24,.45);opacity:0;transform:rotate(var(--r,-3deg)) translateY(6px) scale(.94);transition:opacity .16s ease,transform .22s cubic-bezier(.2,.7,.2,1)}'
    + '.ap-print.on{opacity:1;transform:rotate(var(--r,-3deg))}'
    + '.ap-print::before{content:"";position:absolute;left:50%;top:-9px;width:54px;height:16px;margin-left:-27px;background:rgba(169,198,182,.8);transform:rotate(-3deg)}'
    + '.ap-print img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#dfe3dd}'
    + '.ap-print b{display:block;padding:5px 2px 6px;font:400 1.2rem/1.05 var(--hand,"Nanum Pen Script",cursive);color:#141B18;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'html.has-prints .rebus.arch-rebus .pic:hover,html.has-prints .rebus.arch-rebus a:focus-visible .pic{transform:rotate(var(--r,0deg))}'
    + '.arch-rebus .iw{transition:color .3s ease}'
    + '.arch-rebus.inking .iw{color:#7C8A83}'
    + '.arch-rebus.inking .iw.inked{color:inherit}'
    + '.arch-rebus.inking sup{transition:opacity .3s;opacity:.45}.arch-rebus.inked-all sup{opacity:1}'
    + '.ink-ball{position:absolute;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#3D6A58;pointer-events:none;z-index:5;will-change:transform;'
    + 'box-shadow:inset -2px -3px 0 rgba(20,27,24,.25);transition:opacity .4s ease}'
    + '@media (prefers-reduced-motion:reduce){.ap-print{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- 1. hover prints ---------- */
  if (fine && list) {
    var FLOORS = ['Brand Work', 'Spatial Design', 'Photography', 'Mindfulness', 'Coursework'];
    var reel = FLOORS.map(function(f){
      return [].filter.call(list.querySelectorAll('li[data-c="' + f + '"]'), function(li){ return li.querySelector('img'); }).map(function(li){
        var id = li.querySelector('a').getAttribute('href').split(/[=#]/)[1], t = li.querySelector('.t');
        return { src: 'images/thumbs/' + id + '.jpg', title: t ? t.textContent.trim() : '' };
      });
    });
    var pr = document.createElement('div'), img = new Image(), cap = document.createElement('b');
    pr.className = 'ap-print'; pr.setAttribute('aria-hidden', 'true'); img.alt = '';
    pr.appendChild(img); pr.appendChild(cap); intro.appendChild(pr);
    document.documentElement.classList.add('has-prints');

    // load every floor's thumbs once, the first time the mouse comes near the line
    var loaded = false;
    p.addEventListener('pointerenter', function(){
      if (loaded) return; loaded = true;
      reel.forEach(function(r){ r.forEach(function(x){ var i = new Image(); i.src = x.src; if (i.decode) i.decode().catch(function(){}); }); });
    });

    var timer = 0, cur = null, k = 0;
    function show(f){
      var r = reel[f]; if (!r || !r.length) return;
      img.src = r[k % r.length].src; cap.textContent = r[k % r.length].title;
    }
    function place(a){
      var ir = intro.getBoundingClientRect(), ar = a.getBoundingClientRect(), w = pr.offsetWidth, h = pr.offsetHeight;
      var x = ar.left - ir.left + ar.width / 2 - w / 2, y = ar.top - ir.top - h - 14;
      x = Math.max(0, Math.min(x, ir.width - w));
      if (ar.top - h - 14 < 70) y = ar.bottom - ir.top + 14;   // no room above, under the sticky nav: hang it below
      pr.style.left = x + 'px'; pr.style.top = y + 'px';
    }
    function open(a){
      var f = +a.dataset.lv - 1; if (cur === a) return;
      close(); cur = a; k = 0;
      pr.style.setProperty('--r', (a.dataset.lv % 2 ? -3 : 2.5) + 'deg');
      show(f); place(a); pr.classList.add('on');
      if (!reduce) timer = setInterval(function(){ k++; show(f); snd('wind'); }, 260);
    }
    function close(){ clearInterval(timer); timer = 0; cur = null; pr.classList.remove('on'); }
    p.addEventListener('pointerover', function(e){ var a = e.target.closest('a[data-lv]'); if (a) open(a); });
    p.addEventListener('pointerout', function(e){ var a = e.target.closest('a[data-lv]'); if (a && !a.contains(e.relatedTarget)) close(); });
    p.addEventListener('focusin', function(e){ var a = e.target.closest('a[data-lv]'); if (a) open(a); });
    p.addEventListener('focusout', close);
    addEventListener('scroll', function(){ if (cur) place(cur); }, { passive: true });
  }

  /* ---------- 2. ink ball ---------- */
  if (reduce || !('IntersectionObserver' in window)) return;

  // wrap each word of the line in a span, leaving the little pictures and L-tags alone
  var words = [];
  (function visit(node){
    if (node.nodeType === 1) { if (node.matches('sup, .pic')) return; [].slice.call(node.childNodes).forEach(visit); return; }
    if (node.nodeType !== 3 || !node.data.trim()) return;
    var bits = node.data.split(/(\s+)/).filter(Boolean).map(function(s){
      if (!s.trim()) return document.createTextNode(s);
      var sp = document.createElement('span'); sp.className = 'iw'; sp.textContent = s; words.push({ el: sp, inked: false }); return sp;
    });
    bits.forEach(function(b){ node.parentNode.insertBefore(b, node); }); node.parentNode.removeChild(node);
  })(p);
  if (!words.length) return;
  p.classList.add('inking');

  var R = 8, G = 1500, MAXV = 1500, LIMIT = 40, ball = null, x = 0, y = 0, vx = 0, vy = 0, W = 0, H = 0;
  var running = false, started = false, raf = 0, lastT = 0, elapsed = 0, inkedN = 0, leaving = false, rest = 0;

  function measure(){
    var pr0 = p.getBoundingClientRect(); W = pr0.width; H = pr0.height;
    words.forEach(function(w){ var r = w.el.getBoundingClientRect(); w.l = r.left - pr0.left; w.t = r.top - pr0.top + r.height * .18; w.r = w.l + r.width; w.b = r.bottom - pr0.top - r.height * .12; });
  }
  function offset(){ var a = intro.getBoundingClientRect(), b = p.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top }; }
  function ink(w){
    if (w.inked) return; w.inked = true; w.el.classList.add('inked'); inkedN++;
    snd('note', inkedN % 7);
    if (inkedN === words.length) finish();
  }
  function finish(){ leaving = true; p.classList.add('inked-all'); }
  function jump(){
    // aim a hop at a word that is still grey
    var left = words.filter(function(w){ return !w.inked; });
    if (!left.length) return;
    var w = left[Math.floor(Math.random() * left.length)], tx = (w.l + w.r) / 2 + (Math.random() - .5) * 20, ty = (w.t + w.b) / 2;
    var T = .55 + Math.random() * .3;
    vx = (tx - x) / T; vy = (ty - y - .5 * G * T * T) / T;
  }
  function step(dt){
    vy += G * dt;
    var sp = Math.hypot(vx, vy); if (sp > MAXV) { vx *= MAXV / sp; vy *= MAXV / sp; }
    x += vx * dt; y += vy * dt;
    if (leaving) return;
    if (x < R) { x = R; vx = Math.abs(vx) * .8; } else if (x > W - R) { x = W - R; vx = -Math.abs(vx) * .8; }
    if (y > H - R) {                         // the floor under the line
      y = H - R; vy = -Math.abs(vy) * .55; vx *= .9;
      if (Math.abs(vy) < 160) { rest++; if (rest > 2) { rest = 0; jump(); } }
    }
    for (var i = 0; i < words.length; i++) {
      var w = words[i]; if (w.inked) continue;
      var cx = Math.max(w.l, Math.min(x, w.r)), cy = Math.max(w.t, Math.min(y, w.b)), dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= R * R) continue;
      var d = Math.sqrt(d2) || .01, nx = d2 ? dx / d : 0, ny = d2 ? dy / d : -1;
      x = cx + nx * R; y = cy + ny * R;
      var dot = vx * nx + vy * ny; if (dot < 0) { vx -= 1.75 * dot * nx; vy -= 1.75 * dot * ny; }
      ink(w);
    }
  }
  function frame(t){
    raf = 0; if (!running) return;
    var dt = Math.min(.033, (t - (lastT || t)) / 1000); lastT = t; elapsed += dt;
    for (var s = 0; s < 4; s++) step(dt / 4);
    var o = offset(); ball.style.transform = 'translate(' + (o.x + x).toFixed(1) + 'px,' + (o.y + y).toFixed(1) + 'px)';
    if (!leaving && elapsed > LIMIT) { words.forEach(function(w){ if (!w.inked) { w.inked = true; w.el.classList.add('inked'); } }); finish(); }
    if (leaving && y > H + 160) { ball.style.opacity = '0'; running = false; setTimeout(function(){ ball.remove(); }, 450); return; }
    raf = requestAnimationFrame(frame);
  }
  function start(){
    started = true; measure();
    ball = document.createElement('i'); ball.className = 'ink-ball'; ball.setAttribute('aria-hidden', 'true'); intro.appendChild(ball);
    x = W * (.15 + Math.random() * .3); y = -90; vx = 120 + Math.random() * 160; vy = 0;
    run(true);
  }
  function run(go){ if (go && !running && (!leaving || ball)) { running = true; lastT = 0; raf = requestAnimationFrame(frame); } else if (!go) running = false; }

  new IntersectionObserver(function(es){
    var e = es[0];
    if (!started) { if (e.intersectionRatio > .6) start(); return; }
    if (ball && ball.isConnected) run(e.isIntersecting);
  }, { threshold: [0, .6] }).observe(p);
  addEventListener('resize', function(){ if (started) measure(); });
})();
