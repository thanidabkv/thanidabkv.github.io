/* A pencil line that draws itself down the margin as you scroll, looping once
   around each label it passes, like circling things on a printout.
   InkLine(box, items, label): box holds the line in its left padding,
   items() returns the stops, label(item) is the element to circle.
   A label far to the right gets a small loop in the margin instead. */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  /* the same wobble every load */
  function rand(seed){ return function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  window.InkLine = function(box, items, label){
    if (!box) return;
    /* called again after the page re-renders: put the line back and redraw */
    if (box._ink) return box._ink();
    var svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'ink-line'); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(path); box.appendChild(svg);
    var samples = [], total = 0, raf = 0, t;

    function build(){
      if (!svg.isConnected) return;
      var r = rand(7), B = box.getBoundingClientRect(), K = .5523;
      var gut = parseFloat(getComputedStyle(box).paddingLeft) || 36, gx = gut * .42;
      function j(n){ return (r() - .5) * n; }
      var list = items(), y = null, d = '';
      list.forEach(function(it){
        var el = label(it); if (!el) return;
        /* measure the text itself, not its full-width box */
        var rg = document.createRange(); rg.selectNodeContents(el);
        var b = rg.getBoundingClientRect(); if (!b.width) return;
        var cx = b.left - B.left + b.width / 2, cy = b.top - B.top + b.height / 2;
        var near = cx - b.width / 2 < B.width * .45 && b.height < 48 && b.width < B.width * .4, rx, ry;
        if (near){ rx = b.width / 2 + 12; ry = b.height / 2 + 8; }
        else { rx = 9; ry = 9; cx = gx + 12; }
        var lx = cx - rx;
        if (y === null){ y = Math.max(0, cy - ry - 80); d = 'M' + gx + ' ' + y; }
        if (cy - ry < y + 10) return;
        /* wander down the margin, then swing out to the label */
        var mid = (y + cy) / 2;
        d += ' C' + (gx + j(12)) + ' ' + (y + (mid - y) * .5) + ' ' + (gx + j(12)) + ' ' + (mid + (cy - mid) * .3) + ' ' + gx + ' ' + (cy - ry - 18);
        d += ' C' + gx + ' ' + (cy - ry - 4) + ' ' + (lx + j(3)) + ' ' + (cy - ry * 1.4) + ' ' + lx + ' ' + cy;
        /* circle it */
        d += ' C' + lx + ' ' + (cy + K * ry) + ' ' + (cx - K * rx) + ' ' + (cy + ry + j(2)) + ' ' + cx + ' ' + (cy + ry);
        d += ' C' + (cx + K * rx) + ' ' + (cy + ry) + ' ' + (cx + rx + j(3)) + ' ' + (cy + K * ry) + ' ' + (cx + rx) + ' ' + (cy + j(2));
        d += ' C' + (cx + rx) + ' ' + (cy - K * ry) + ' ' + (cx + K * rx) + ' ' + (cy - ry - 2) + ' ' + (cx + j(4)) + ' ' + (cy - ry - 1);
        d += ' C' + (cx - K * rx) + ' ' + (cy - ry) + ' ' + (lx - 4) + ' ' + (cy - K * ry) + ' ' + (lx - 2) + ' ' + (cy + ry * .35);
        /* and back to the margin */
        d += ' C' + (lx - 1) + ' ' + (cy + ry + 6) + ' ' + gx + ' ' + (cy + ry + 2) + ' ' + gx + ' ' + (cy + ry + 26);
        y = cy + ry + 26;
      });
      if (y === null){ path.removeAttribute('d'); total = 0; return; }
      var last = list[list.length - 1];
      var end = last ? last.getBoundingClientRect().bottom - B.top - 24 : B.height - 6;
      if (end > y + 20) d += ' C' + (gx + 6) + ' ' + (y + (end - y) * .4) + ' ' + (gx - 6) + ' ' + (y + (end - y) * .7) + ' ' + gx + ' ' + end;
      svg.setAttribute('viewBox', '0 0 ' + B.width + ' ' + B.height);
      path.setAttribute('d', d);
      total = path.getTotalLength();
      path.style.strokeDasharray = total + ' ' + total;
      /* a scroll key per point: it follows the line down, and keeps moving
         (slower) while a loop doubles back up, so loops draw smoothly */
      samples = []; var key = 0, prevL = 0, N = Math.max(300, Math.round(total / 6));
      for (var i = 0; i <= N; i++){
        var L = total * i / N, py = path.getPointAtLength(L).y;
        key = py > key ? py : key + (L - prevL) * .5;
        prevL = L; samples.push([L, key]);
      }
      draw();
    }

    function draw(){
      raf = 0;
      if (!total) return;
      if (still.matches){ path.style.strokeDashoffset = 0; return; }
      /* the pen sits about two thirds down the screen */
      var pen = innerHeight * .66 - box.getBoundingClientRect().top, L = 0, lo = 0, hi = samples.length - 1;
      while (lo <= hi){ var m = (lo + hi) >> 1; if (samples[m][1] <= pen){ L = samples[m][0]; lo = m + 1; } else hi = m - 1; }
      path.style.strokeDashoffset = total - L;
    }

    function soon(){ if (!raf) raf = requestAnimationFrame(draw); }
    function later(){ clearTimeout(t); t = setTimeout(build, 150); }
    addEventListener('scroll', soon, { passive: true });
    addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    /* photos load later and push sections down */
    box.addEventListener('load', later, true);
    box._ink = function(){ if (!svg.isConnected) box.appendChild(svg); build(); };
    build();
  };
})();
