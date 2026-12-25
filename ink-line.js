/* A pencil line that draws itself down the Experience list as you scroll.
   It loops once around each job, like circling dates on a printout. */
(function(){
  var list = document.querySelector('.exp');
  if (!list) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ink-line');
  svg.setAttribute('aria-hidden', 'true');
  var path = document.createElementNS(NS, 'path');
  svg.appendChild(path);
  list.appendChild(svg);

  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var samples = [], total = 0, raf = 0;

  /* the same wobble every load */
  function rand(seed){ return function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function build(){
    var r = rand(7), box = list.getBoundingClientRect();
    var gut = parseFloat(getComputedStyle(list).paddingLeft) || 36;
    var gx = gut * .42, K = .5523;
    function j(n){ return (r() - .5) * n; }
    var items = list.querySelectorAll(':scope > li');
    var y = 0, d = 'M' + gx + ' 0';
    items.forEach(function(li){
      var date = li.querySelector('.mono');
      if (!date) return;
      /* measure the date text itself, not its full-width box */
      var rg = document.createRange(); rg.selectNodeContents(date);
      var b = rg.getBoundingClientRect();
      var rx = b.width / 2 + 12, ry = b.height / 2 + 8;
      var cx = b.left - box.left + b.width / 2, cy = b.top - box.top + b.height / 2;
      var lx = cx - rx;
      if (cy - ry < y + 10) return;
      /* wander down the margin, then swing out to the date */
      var mid = (y + cy) / 2;
      d += ' C' + (gx + j(12)) + ' ' + (y + (mid - y) * .5) + ' ' + (gx + j(12)) + ' ' + (mid + (cy - mid) * .3) + ' ' + gx + ' ' + (cy - ry - 18);
      d += ' C' + gx + ' ' + (cy - ry - 4) + ' ' + (lx + j(3)) + ' ' + (cy - ry * 1.4) + ' ' + lx + ' ' + cy;
      /* circle the date, the way you'd circle it on a printout */
      d += ' C' + lx + ' ' + (cy + K * ry) + ' ' + (cx - K * rx) + ' ' + (cy + ry + j(2)) + ' ' + cx + ' ' + (cy + ry);
      d += ' C' + (cx + K * rx) + ' ' + (cy + ry) + ' ' + (cx + rx + j(3)) + ' ' + (cy + K * ry) + ' ' + (cx + rx) + ' ' + (cy + j(2));
      d += ' C' + (cx + rx) + ' ' + (cy - K * ry) + ' ' + (cx + K * rx) + ' ' + (cy - ry - 2) + ' ' + (cx + j(4)) + ' ' + (cy - ry - 1);
      d += ' C' + (cx - K * rx) + ' ' + (cy - ry) + ' ' + (lx - 4) + ' ' + (cy - K * ry) + ' ' + (lx - 2) + ' ' + (cy + ry * .35);
      /* and back to the margin */
      d += ' C' + (lx - 1) + ' ' + (cy + ry + 6) + ' ' + gx + ' ' + (cy + ry + 2) + ' ' + gx + ' ' + (cy + ry + 26);
      y = cy + ry + 26;
    });
    var end = box.height - 6;
    if (end > y + 20) d += ' C' + (gx + 6) + ' ' + (y + (end - y) * .4) + ' ' + (gx - 6) + ' ' + (y + (end - y) * .7) + ' ' + gx + ' ' + end;
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    path.setAttribute('d', d);
    total = path.getTotalLength();
    path.style.strokeDasharray = total + ' ' + total;
    /* a scroll key per point: it follows the line down, and keeps moving
       (slower) while the loop doubles back up, so loops draw smoothly */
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
    if (still.matches){ path.style.strokeDashoffset = 0; return; }
    /* the pen sits about two thirds down the screen */
    var pen = innerHeight * .66 - list.getBoundingClientRect().top, L = 0;
    for (var i = 0; i < samples.length; i++){ if (samples[i][1] > pen) break; L = samples[i][0]; }
    path.style.strokeDashoffset = total - L;
  }

  function soon(){ if (!raf) raf = requestAnimationFrame(draw); }
  addEventListener('scroll', soon, { passive: true });
  var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(build, 150); });
  if (window.ResizeObserver) new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(build, 150); }).observe(list);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  build();
})();
