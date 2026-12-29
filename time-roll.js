/* Experience, rewinding: the year pinned over the list rolls back like a counter
   as each job passes under it. Newest first, so scrolling down goes back in time. */
(function(){
  var roll = document.querySelector('.yr-roll'), list = document.querySelector('.exp');
  if (!roll || !list) return;
  var items = [].slice.call(list.querySelectorAll(':scope > li')), cols = roll.querySelectorAll('.odo .d i'), count = roll.querySelector('.yr-n');
  var years = items.map(function(li){ var m = (li.querySelector('.mono') || li).textContent.match(/(19|20)\d\d/); return m ? m[0] : ''; });
  var on = -1, raf = 0;
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function show(i){
    if (i === on) return; on = i;
    var y = years[i] || years[0];
    for (var k = 0; k < 4; k++) cols[k].style.transform = 'translateY(' + (-(+y[k] || 0)) + 'em)';
    count.textContent = pad(i + 1) + ' / ' + pad(items.length);
    items.forEach(function(li, j){ li.classList.toggle('now', j === i); });
  }
  function check(){
    raf = 0;
    var line = roll.getBoundingClientRect().bottom + innerHeight * .18, i = 0;
    for (var j = 0; j < items.length; j++) if (items[j].getBoundingClientRect().top <= line) i = j;
    show(i);
  }
  addEventListener('scroll', function(){ if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  addEventListener('resize', check);
  check();
  /* the counter only rolls once the visitor scrolls, so it never opens on 0000 */
  addEventListener('scroll', function(){ roll.classList.add('ready'); }, { passive: true, once: true });
})();
