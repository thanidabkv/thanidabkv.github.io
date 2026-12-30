/* Selected Work as a 35mm strip on a light table.
   Built from the .work-list articles already on the page, so the page still works without JavaScript.
   Drag the strip (or use the arrows / keys); the frame in the middle gets circled in grease pencil.
   The last two frames are blank on purpose: one points to the Archive, one is for you. */
(function(){
  var list = document.querySelector('.work-list'), reel = document.getElementById('reel');
  if (!list || !reel) return;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function txt(el){ return el ? el.textContent.trim() : ''; }

  var W = [].map.call(list.querySelectorAll('.proj'), function(a, i){
    var edge = a.querySelectorAll('.edge .mono');
    return { title: txt(a.querySelector('h3')), role: txt(a.querySelector('.text > .mono')), text: txt(a.querySelector('.text p')),
             href: a.querySelector('a.more').getAttribute('href'), note: a.querySelector('.dev-note'), pen: a.getAttribute('data-pen') || '', tag: a.getAttribute('data-tag') || '', place: txt(edge[0]), date: txt(edge[1]),
             src: 'images/strip/' + (a.getAttribute('data-strip') || String(i + 1).padStart(2, '0')) + '.jpg?v=2' };
  });
  document.documentElement.classList.add('has-reel');

  var vp = reel.querySelector('.reel-vp'), strip = reel.querySelector('.reel-strip'), cap = reel.querySelector('.reel-cap');

  strip.innerHTML = '<div class="roll"><div class="leader" aria-hidden="true"><span>THANIDA 400 · TB-35</span></div>'
    + W.map(function(p, i){
        return '<div class="cell" data-i="' + i + '"><span class="brand" aria-hidden="true">THANIDA 400' + (p.tag ? ' · ' + esc(p.tag.toUpperCase()) : '') + '</span>'
          + '<a class="fr" href="' + p.href + '" aria-label="' + esc([p.title, p.tag, p.pen].filter(Boolean).join(', ')) + '"><img src="' + p.src + '" alt="' + esc(p.title) + '" draggable="false" loading="lazy">'
          + '</a>'
          + (p.pen ? '<span class="res" aria-hidden="true">' + esc(p.pen.toUpperCase()) + '</span>' : '')
          + '<i class="pick" aria-hidden="true"></i><span class="no" aria-hidden="true">' + (i + 1) + 'A</span></div>';
      }).join('')
    + '<div class="cell blank arch" data-i="' + W.length + '"><span class="brand" aria-hidden="true">THANIDA 400</span>'
    + '<a class="fr" href="#archive"><svg class="bp" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M30 30H270V110H160V175H30Z" stroke-width="3"/><path d="M110 30V110M190 30V110M30 110H110M30 145H110M110 110V175"/><path d="M110 70a22 22 0 0 1 22 22M190 70a22 22 0 0 0-22 22" stroke-dasharray="3 3"/><path d="M122 120h30M122 130h30M122 140h30M122 150h30M122 160h30M137 115v55" stroke-width="1"/></g><g fill="currentColor" font-family="Architects Daughter, cursive" font-size="10"><text x="40" y="48">C1</text><text x="120" y="48">D1</text><text x="200" y="48">P1</text><text x="40" y="128">W1</text><text x="40" y="162">S1</text></g></svg><span class="say">The rest of the roll<br><i>is in the Archive</i></span><span class="go">take the stairs →</span></a>'
    + '<i class="pick" aria-hidden="true"></i><span class="no" aria-hidden="true">' + (W.length + 1) + 'A</span></div>'
    + '<div class="cell blank" data-i="' + (W.length + 1) + '"><span class="brand" aria-hidden="true">THANIDA 400</span>'
    + '<a class="fr" href="#contact"><span class="fog"></span><span class="say">This frame is waiting<br><i>for your project</i></span><span class="go">let\'s work together →</span></a>'
    + '<i class="pick" aria-hidden="true"></i><span class="no" aria-hidden="true">' + (W.length + 2) + 'A</span></div>'
    + '<div class="leader end"></div></div>';

  var cells = [].slice.call(strip.querySelectorAll('.cell')), cur = 0, target = 0, min = 0, onI = -1, ready = false;
  function size(){ var w = reel.clientWidth || innerWidth; reel.style.setProperty('--h', Math.round(w < 700 ? Math.min(w * .52, 240) : Math.max(170, Math.min(w * .25, (innerHeight - 540) / 1.45, 400))) + 'px'); notch(); }
  // frame numbers sit in a gap between two sprocket holes; the holes repeat every .18h from the roll's left edge
  function notch(){
    var h = parseFloat(getComputedStyle(reel).getPropertyValue('--h')) || 0, p = h * .18;
    if (!p) return;
    strip.querySelectorAll('.cell').forEach(function(c){
      var no = c.querySelector('.no'); if (!no) return;
      var L = c.offsetLeft, k = Math.round((L + h * .32) / p);
      no.style.left = (k * p - L) + 'px';
    });
  }
  strip.addEventListener('load', function(e){ if (e.target.tagName === 'IMG') notch(); }, true);
  function bounds(){ min = Math.min(0, vp.clientWidth - strip.scrollWidth); }
  function clamp(){ target = Math.max(min - 120, Math.min(120, target)); }
  function centre(i){ var c = cells[i]; return vp.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2); }
  var want = -1;
  function snap(i){ want = Math.max(0, Math.min(cells.length - 1, i)); target = centre(want); }
  function step(d){ snap((want < 0 ? onI : want) + d); }
  function home(){ size(); bounds(); target = cur = centre(0); ready = true; }
  addEventListener('resize', function(){ if (!ready) return; size(); bounds(); snap(Math.max(onI, 0)); });

  // trackpad side-swipes move the strip; ordinary vertical scrolling still scrolls the page
  vp.addEventListener('wheel', function(e){ if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); want = -1; target -= e.deltaX; clamp(); } }, { passive: false });
  vp.addEventListener('keydown', function(e){
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  strip.addEventListener('focusin', function(e){ var c = e.target.closest('.cell'); if (c) { snap(+c.dataset.i); vp.scrollLeft = 0; } });
  reel.querySelector('.prev').onclick = function(){ step(-1); };
  reel.querySelector('.next').onclick = function(){ step(1); };
  // the short-on-time note jumps the strip to that frame instead of leaving the page
  document.querySelectorAll('.reel-short a[data-frame]').forEach(function(l){ l.addEventListener('click', function(e){ e.preventDefault(); snap(+l.dataset.frame); vp.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); });

  // drag with a little momentum; a drag never counts as a click
  var down = null, last = 0, vel = 0, moved = 0;
  vp.addEventListener('pointerdown', function(e){ if (e.button) return; down = e.clientX; last = e.clientX; vel = 0; moved = 0; want = -1; });
  addEventListener('pointermove', function(e){
    if (down !== null) { var d = e.clientX - last; last = e.clientX; vel = d; moved += Math.abs(d); if (moved > 5) vp.classList.add('dragging'); target += d; cur += d; }
  });
  addEventListener('pointerup', function(){
    if (down === null) return; down = null; vp.classList.remove('dragging');
    target += vel * 12; clamp(); setTimeout(function(){ target = Math.max(min, Math.min(0, target)); }, 140);
  });
  vp.addEventListener('click', function(e){ if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  vp.addEventListener('dragstart', function(e){ e.preventDefault(); });


  function caption(i){
    var p = W[i];
    cap.innerHTML = p
      ? '<span class="no">' + (i + 1) + 'A</span><span class="role">' + esc(p.role) + (p.tag ? ' · ' + esc(p.tag) : '') + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>'
        + '<span class="meta">' + esc(p.place) + ' · ' + esc(p.date) + '</span><a href="' + p.href + '">Read the story <span aria-hidden="true">→</span></a>'
        + (p.note ? '<a class="hand dev-note" href="' + p.note.getAttribute('href') + '">' + esc(txt(p.note)) + '</a>' : '')
      : i === W.length
      ? '<span class="no">' + (i + 1) + 'A</span><span class="role">Rest of the roll</span><h3>More work in the Archive</h3><p>Campaigns, events, design, writing and coursework, one floor for each.</p>'
        + '<span class="meta">5 floors</span><a href="#archive">Open the Archive <span aria-hidden="true">→</span></a>'
      : '<span class="no">' + (i + 1) + 'A</span><span class="role">Unexposed</span><h3>Your project, maybe?</h3><p>I\'m looking for summer 2027 internships and freelance work in brand, PR and design.</p>'
        + '<span class="meta">Syracuse, NY · Bangkok, TH</span><a href="#contact">Say hello <span aria-hidden="true">→</span></a>';
  }

  function tick(){
    if (reel.offsetParent !== null) {
      if (!ready) home();
      cur += (target - cur) * .14;
      strip.style.transform = 'translateX(' + cur.toFixed(2) + 'px) rotate(-1deg)';
      var mid = vp.getBoundingClientRect().left + vp.clientWidth / 2, best = 0, bd = 1e9;
      cells.forEach(function(c, i){ var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== onI) { if (onI >= 0 && window.SND) SND.play('advance'); onI = best; cells.forEach(function(c, i){ c.classList.toggle('on', i === best); }); caption(best); }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
