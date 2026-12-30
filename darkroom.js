/* Darkroom print: a blank sheet of photo paper in a developer tray.
   Rub it and the picture comes up where you rubbed, shadows first,
   highlights last, the way a real print does. Paper and ink stay on palette. */
(function(){
  var PAPER = [237, 239, 234], INK = [20, 27, 24];

  function smooth(e){ e = e < 0 ? 0 : e > 1 ? 1 : e; return e * e * (3 - 2 * e); }

  function setup(fig){
    if (fig.dataset.ready) return; fig.dataset.ready = '1';
    var cv = fig.querySelector('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    var src = fig.getAttribute('data-src'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var note = fig.querySelector('.dr-note'), all = fig.querySelector('.dr-all'), again = fig.querySelector('.dr-new');
    var W = 0, H = 0, dens = null, exp = null, out = null, dirty = false, raf = 0, done = false, auto = 0;
    var img = new Image();
    img.decoding = 'async';
    img.onload = size;
    img.src = src;

    function size(){
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      var w = Math.min(900, Math.round(r.width * Math.min(2, devicePixelRatio || 1)));
      var h = Math.round(w * img.naturalHeight / img.naturalWidth);
      var old = exp, ow = W, oh = H;
      W = cv.width = w; H = cv.height = h;
      ctx.drawImage(img, 0, 0, W, H);
      var px = ctx.getImageData(0, 0, W, H).data;
      dens = new Float32Array(W * H); exp = new Float32Array(W * H);
      for (var i = 0, n = W * H; i < n; i++){
        var L = (px[i*4] * .299 + px[i*4+1] * .587 + px[i*4+2] * .114) / 255;
        dens[i] = 1 - L;
      }
      /* keep what was already developed if the box changes size */
      if (old){ for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) exp[y*W+x] = old[Math.floor(y*oh/H)*ow + Math.floor(x*ow/W)]; }
      out = ctx.createImageData(W, H);
      paint();
    }

    function paint(){
      raf = 0;
      if (auto){ var k = (performance.now() - auto) / 1400; for (var a = 0; a < exp.length; a++) exp[a] = Math.max(exp[a], k * (1.15 - dens[a] * .3)); if (k < 1.1) dirty = true; else auto = 0; }
      var d = out.data, sum = 0;
      for (var i = 0, n = W * H; i < n; i++){
        var e = exp[i]; sum += e > 1 ? 1 : e;
        /* dark parts reach full tone first: a shadow needs less time in the tray */
        var t = dens[i] * smooth(e * (1.25 + dens[i] * .6));
        d[i*4]   = PAPER[0] + (INK[0] - PAPER[0]) * t;
        d[i*4+1] = PAPER[1] + (INK[1] - PAPER[1]) * t;
        d[i*4+2] = PAPER[2] + (INK[2] - PAPER[2]) * t;
        d[i*4+3] = 255;
      }
      ctx.putImageData(out, 0, 0);
      if (!done && sum / (W * H) > .82){ done = true; if (window.SND) SND.play('shutter'); fig.classList.add('done'); if (note) note.textContent = note.getAttribute('data-done') || note.textContent; if (again){ again.hidden = false; if (all && document.activeElement === all) again.focus(); } if (all) all.hidden = true; }
      if (dirty){ dirty = false; raf = requestAnimationFrame(paint); }
    }
    function soon(){ if (!raf) raf = requestAnimationFrame(paint); }

    /* a soft round sponge; quick strokes put down less than slow rubbing */
    var last = null;
    function dab(cx, cy, amt){
      var R = W * .08, R2 = R * R;
      var x0 = Math.max(0, cx - R | 0), x1 = Math.min(W - 1, cx + R | 0), y0 = Math.max(0, cy - R | 0), y1 = Math.min(H - 1, cy + R | 0);
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++){
        var dx = x - cx, dy = y - cy, q = (dx*dx + dy*dy) / R2;
        if (q < 1){ var i = y * W + x; exp[i] = Math.min(1.4, exp[i] + amt * (1 - q) * (1 - q)); }
      }
    }
    function at(e){ var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    function move(e){
      if (!W || (e.pointerType !== 'mouse' && !e.buttons && e.type !== 'pointerdown')) return;
      var p = at(e);
      if (last){
        var dx = p[0] - last[0], dy = p[1] - last[1], dist = Math.hypot(dx, dy), step = W * .02, n = Math.max(1, Math.ceil(dist / step));
        for (var s = 1; s <= n; s++) dab(last[0] + dx * s / n, last[1] + dy * s / n, .09);
      } else dab(p[0], p[1], .09);
      last = p; soon();
      if (note && !fig.classList.contains('rubbing')) fig.classList.add('rubbing');
    }
    cv.addEventListener('pointerdown', function(e){ last = null; if (e.pointerType !== 'mouse') cv.setPointerCapture(e.pointerId); move(e); });
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerleave', function(){ last = null; });
    cv.addEventListener('pointerup', function(){ last = null; });

    if (all) all.addEventListener('click', function(){
      if (still){ for (var i = 0; i < exp.length; i++) exp[i] = 1.4; soon(); return; }
      auto = performance.now(); dirty = true; soon();
    });
    if (again) again.addEventListener('click', function(){
      exp.fill(0); done = false; fig.classList.remove('done', 'rubbing');
      if (note) note.textContent = note.getAttribute('data-start'); again.hidden = true; if (all){ all.hidden = false; all.focus(); }
      soon();
    });
    var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(function(){ if (img.complete) size(); }, 200); });
  }

  window.Darkroom = { init: function(root){ (root || document).querySelectorAll('.dr').forEach(setup); } };
})();
