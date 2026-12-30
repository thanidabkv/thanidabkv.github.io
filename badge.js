/* The name badge on the Board: it hangs from a pin on a lanyard and swings.
   Drag it sideways to swing it; a mouse passing over gives it a small nudge.
   The charms on the clip lag behind and settle on their own springs. */
(function(){
  var L = document.getElementById('lanyard');
  if (!L) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var charms = [].slice.call(L.querySelectorAll('.charm')).map(function(el, i){ return { el: el, r: parseFloat(el.dataset.rest) || 0, a: 0, v: 0, k: .018 + i * .006 }; });
  var a = 0, v = 0, drag = null, on = false, raf = 0, first = true;

  function pivot(){ var r = L.parentElement.getBoundingClientRect(); var oy = parseFloat(getComputedStyle(L).transformOrigin.split(' ')[1]) || 9; return { x: r.left + r.width / 2, y: r.top + oy }; }
  function ang(e){ var P = pivot(); return Math.atan2(e.clientX - P.x, Math.max(40, e.clientY - P.y)); }

  L.addEventListener('pointerdown', function(e){
    if (e.button) return;
    drag = { off: ang(e) - a, last: a };
    try { L.setPointerCapture(e.pointerId); } catch (_) {} L.classList.add('grab'); wake(); if (window.SND) SND.play('jingle');
  });
  L.addEventListener('pointermove', function(e){
    if (drag) { var n = Math.max(-1, Math.min(1, ang(e) - drag.off)); v = n - a; a = n; }
    else if (e.pointerType === 'mouse' && !reduce) { v -= e.movementX * .00045; wake(); }
  });
  function up(){ if (!drag) return; drag = null; L.classList.remove('grab'); v = Math.max(-.08, Math.min(.08, v)); }
  L.addEventListener('pointerup', up); L.addEventListener('pointercancel', up);
  L.addEventListener('dragstart', function(e){ e.preventDefault(); });

  function tick(now){
    raf = 0;
    if (!drag) { v += -.011 * a - .045 * v; a += v; }
    var idle = reduce ? 0 : Math.sin(now / 1500) * .025;
    var still = Math.abs(v) < .00005 && Math.abs(a) < .0005;
    charms.forEach(function(c){
      c.v += -c.k * (c.a - a * .85 - idle) - .07 * c.v; c.a += c.v;
      if (Math.abs(c.v) > .00005) still = false;
      c.el.style.transform = 'rotate(' + (c.r + c.a * 57.3).toFixed(2) + 'deg)';
    });
    L.style.transform = 'rotate(' + (-a * 57.3).toFixed(3) + 'deg)';
    if (on && (drag || !still || !reduce)) raf = requestAnimationFrame(tick);
  }
  function wake(){ if (!raf && on) raf = requestAnimationFrame(tick); }

  // only animate while the badge is on screen; give it a little swing the first time it appears
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(es){
      on = es[0].isIntersecting;
      if (on && first && !reduce) { first = false; v = .012; }
      wake();
    }).observe(L);
  } else { on = true; wake(); }
})();
