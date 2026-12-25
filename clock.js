// Two-city clock: any element with data-clock shows the time in Syracuse and in Bangkok, updated each minute.
(function(){
  var els = document.querySelectorAll('[data-clock]'); if(!els.length || !window.Intl) return;
  function t(z){ return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:z}).format(new Date()); }
  function tick(){ var s = 'Syracuse '+t('America/New_York')+' · Bangkok '+t('Asia/Bangkok');
    els.forEach(function(e){ e.textContent = s; e.setAttribute('title','Local time where I live and where I am from'); }); }
  tick(); setTimeout(function(){ tick(); setInterval(tick, 60000); }, (60 - new Date().getSeconds()) * 1000);
})();
