// Print-ready index: one letter-size sheet listing every archive project, laid out like a drawing schedule.
// Built only when asked, from projects.js, in the archive's own order.
(function(){
  var btn = document.getElementById('print-index'); if(!btn) return;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function build(){
    var P = window.PROJECTS || [], by = {}; P.forEach(function(p){ by[p.id] = p; });
    var rows = [].map.call(document.querySelectorAll('#index li a'), function(a, i){
      var id = (a.getAttribute('href').split('#')[1] || ''), p = by[id] || {}, t = p.headline || (p.tally || [])[0];
      return '<tr><td class="no">'+String(i+1).padStart(2,'0')+'</td><td class="t">'+esc(p.title || a.querySelector('.t').textContent)+'</td><td>'+esc(p.role || '')+'</td><td class="c">'+esc(p.category || '')+'</td><td class="y">'+esc(p.year || '')+'</td><td class="h">'+(t ? '<b>'+esc(t[0])+'</b> '+esc(t[1]) : '')+'</td></tr>';
    }).join('');
    var d = new Date().toLocaleDateString('en-US',{month:'short',year:'numeric'});
    var el = document.getElementById('print-sheet') || document.body.appendChild(Object.assign(document.createElement('section'),{id:'print-sheet'}));
    el.setAttribute('aria-hidden','true');
    el.innerHTML = '<header><div><h1>Thanida Boonkangvan</h1><p>PR student at Syracuse Newhouse, architecture minor. Looking for a Summer 2027 brand/PR internship.</p></div>'
      + '<p class="ct">thanidabkv.github.io<br>thanidabkv@gmail.com<br>linkedin.com/in/thanidabkv</p></header>'
      + '<table><thead><tr><th>No.</th><th>Project</th><th>Role</th><th>Category</th><th>Year</th><th>Headline</th></tr></thead><tbody>'+rows+'</tbody></table>'
      + '<footer><span>Every project has its own page at thanidabkv.github.io</span><dl><div><dt>Sheet</dt><dd>A-01</dd></div><div><dt>Title</dt><dd>Project schedule</dd></div><div><dt>Date</dt><dd>'+esc(d)+'</dd></div></dl></footer>';
  }
  function go(){ build(); document.documentElement.classList.add('printing-index'); window.print(); }
  addEventListener('afterprint', function(){ document.documentElement.classList.remove('printing-index'); });
  btn.addEventListener('click', function(){
    if(window.PROJECTS) return go();
    btn.disabled = true;
    var s = document.createElement('script'); s.src = 'projects.js?v=20261225b';
    s.onload = function(){ btn.disabled = false; go(); };
    s.onerror = function(){ btn.disabled = false; };
    document.head.appendChild(s);
  });
})();
