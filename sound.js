// Sound for the site: a quiet film-projector loop plus small sounds for each object
// (film advancing, archive doors, the elevator, magnets, the lanyard, a rubber stamp).
// Everything is synthesised with Web Audio, so there are no audio files to load.
// Off by default. The paper tag bottom-left turns it on, and the choice is remembered.
// Other scripts call SND.play('name'); it does nothing while sound is off.
// Mouse and trackpad only: on touch screens the tag is hidden and everything stays silent.
(function(){
  var pos = (document.currentScript && document.currentScript.getAttribute('data-pos')) || '';
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var KEY = 'snd', on = false, ctx = null, master = null, amb = null, noiseBuf = null, last = {};
  try { on = localStorage.getItem(KEY) === 'on'; } catch (e) {}

  function setup(){
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  // ---- building blocks ----
  function env(g, t, peak, a, dec){ g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); }
  function noise(t, dur, type, freq, q, peak, a){
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    env(g, t, peak, a || .002, dur); s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function tone(t, freq, dur, peak, type, a, glide){
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    env(g, t, peak, a || .004, dur); o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + .05);
  }

  var STEPS = [0, 2, 4, 7, 9, 12, 14];
  function lvl(f){ return 523.25 * Math.pow(2, STEPS[(+f || 0) % STEPS.length] / 12); }   // C5 upward

  // ---- the sounds ----
  var S = {
    // one frame of 35mm pulled past the gate
    advance: function(t){ noise(t, .03, 'bandpass', 2600, 2.5, .22); tone(t, 140, .05, .12, 'triangle'); },
    // a typewriter key, for links and buttons that have no sound of their own
    tap: function(t){ var p = .9 + Math.random() * .25; noise(t, .016, 'bandpass', 1700 * p, 2, .16); tone(t, 170 * p, .035, .09, 'triangle'); noise(t + .022, .01, 'highpass', 4000, .7, .05); },
    // the film-advance lever ratcheting, while the page scrolls
    wind: function(t){ var p = .85 + Math.random() * .3; noise(t, .01, 'bandpass', 1300 * p, 3, .04); tone(t, 260 * p, .018, .014, 'triangle'); },
    // a pencil tip touching paper, when the mouse lands on a link
    tick: function(t){ var p = 1 + (Math.random() - .5) * .14; noise(t, .008, 'bandpass', 3400 * p, 1.4, .05); tone(t, 1150 * p, .035, .018, 'sine', .002, 850 * p); },
    // the switch on the tag
    toggle: function(t){ noise(t, .018, 'highpass', 3000, .7, .25); tone(t + .012, 520, .05, .08, 'square'); },
    // a door in the archive swings open: latch, then a short creak
    door: function(t){
      noise(t, .025, 'bandpass', 1800, 3, .25);
      var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t + .04); o.frequency.linearRampToValueAtTime(260, t + .38);
      lfo.frequency.value = 23; lg.gain.value = 35; lfo.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 6;
      env(g, t + .04, .06, .05, .32); o.connect(f); f.connect(g); g.connect(master);
      o.start(t + .04); lfo.start(t + .04); o.stop(t + .5); lfo.stop(t + .5);
    },
    // elevator bell when you pick a floor: each floor is a step up a pentatonic scale,
    // L1 lowest, so any order of floors stays in tune
    floor: function(t, f){ var hz = lvl(f); tone(t, hz, 1.1, .09); tone(t, hz * 1.5, .7, .035); tone(t, hz * 4, .08, .015); },
    // the same note, small, when the mouse passes a floor in the directory
    note: function(t, f){ var hz = lvl(f); tone(t, hz * .7, .3, .05, 'sine', .008, hz); tone(t, hz * 4, .05, .01); },
    // a magnet lifted off the board, and pressed back on
    pick: function(t){ noise(t, .02, 'highpass', 2500, .8, .14); },
    drop: function(t){ tone(t, 220, .07, .2, 'triangle', .002, 90); noise(t, .025, 'bandpass', 3200, 2, .18); },
    // the lanyard's charms knocking together
    jingle: function(t){
      for (var i = 0; i < 4; i++) { var dt = t + i * (.035 + Math.random() * .05), fr = 2400 + Math.random() * 2600; tone(dt, fr, .22, .05); tone(dt, fr * 1.51, .12, .02); }
    },
    // rubber stamp for "copied"
    stamp: function(t){ tone(t, 95, .12, .3, 'sine', .002, 55); noise(t, .06, 'lowpass', 900, .7, .22); },
    // camera shutter when a darkroom print is fully developed
    shutter: function(t){ noise(t, .02, 'bandpass', 3800, 1.5, .25); noise(t + .07, .03, 'bandpass', 2200, 1.5, .2); }
  };

  // a projector running in the next room: motor hum, film flutter, a little hiss
  function startAmbient(){
    if (amb || !ctx) return;
    var t = ctx.currentTime, out = ctx.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + .6); out.connect(master);
    var nodes = [];
    function src(){ var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t, Math.random()); nodes.push(s); return s; }
    // hiss and room
    var h = src(), hf = ctx.createBiquadFilter(), hg = ctx.createGain(); hf.type = 'lowpass'; hf.frequency.value = 500; hg.gain.value = .035; h.connect(hf); hf.connect(hg); hg.connect(out);
    // motor
    [[60, .018], [120, .01], [180, .004]].forEach(function(p){ var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = p[0]; g.gain.value = p[1]; o.connect(g); g.connect(out); o.start(t); nodes.push(o); });
    // the gate clattering at 24 frames a second
    var c = src(), cf = ctx.createBiquadFilter(), cg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    cf.type = 'bandpass'; cf.frequency.value = 1700; cf.Q.value = 1.4; cg.gain.value = .012;
    lfo.type = 'square'; lfo.frequency.value = 24; lg.gain.value = .011; lfo.connect(lg); lg.connect(cg.gain); lfo.start(t); nodes.push(lfo);
    c.connect(cf); cf.connect(cg); cg.connect(out);
    amb = { out: out, nodes: nodes };
  }
  function stopAmbient(){
    if (!amb) return; var a = amb, t = ctx.currentTime; amb = null;
    a.out.gain.cancelScheduledValues(t); a.out.gain.setValueAtTime(a.out.gain.value, t); a.out.gain.linearRampToValueAtTime(0, t + .3);
    setTimeout(function(){ a.nodes.forEach(function(n){ try { n.stop(); } catch (e) {} }); a.out.disconnect(); }, 400);
  }

  function ready(){ return on && fine.matches && setup() && ctx.state === 'running'; }
  function play(name, arg){
    if (!ready() || !S[name]) return;
    var now = performance.now(); if (now - (last[name] || 0) < 55) return; last[name] = now;   // dragging the strip fast shouldn't buzz
    S[name](ctx.currentTime + .005, arg);
  }

  // browsers keep audio locked until the visitor clicks or types, so a remembered
  // "on" waits for the first gesture on each page
  function wake(){
    if (!on || !fine.matches || !setup()) return;
    var go = function(){ if (on && !document.hidden) startAmbient(); };
    if (ctx.state === 'running') go(); else ctx.resume().then(go, function(){});
  }
  ['pointerdown', 'keydown'].forEach(function(ev){ addEventListener(ev, wake, true); });

  // links and buttons tap like a typewriter key. Objects with their own sound are skipped.
  var TAP = 'a[href], button, [role="button"], summary, label, .chip';
  var OWN = '.snd, .reel-vp, .reel .prev, .reel .next, .rooms, .floors, #board .obj, #badge, canvas, #copy, #copy-email, .sf-copy';
  function target(el){ var t = el && el.closest && el.closest(TAP); return t && !t.closest(OWN) ? t : null; }
  // real presses only, so clicks fired by code don't add a second sound
  addEventListener('pointerdown', function(e){ if (e.isTrusted && !e.button && target(e.target)) play('tap'); });   // on press, so a link that leaves the page is still heard
  addEventListener('click', function(e){ if (e.isTrusted && e.detail === 0 && target(e.target)) play('tap'); });      // keyboard Enter / Space

  // hover: a pencil tick on arriving at a link, a note on arriving at an Archive floor.
  // Not while scrolling, when things slide under a still cursor.
  var lastScroll = -1e9, lastHover = 0;
  ['wheel', 'scroll'].forEach(function(ev){ addEventListener(ev, function(){ lastScroll = performance.now(); }, { capture: true, passive: true }); });
  addEventListener('pointerover', function(e){
    if (e.pointerType !== 'mouse') return;
    var now = performance.now(); if (now - lastScroll < 150 || now - lastHover < 60) return;
    var fl = e.target.closest && e.target.closest('.floors a[data-f]');
    if (fl) { if (fl.contains(e.relatedTarget)) return; lastHover = now; play('note', fl.dataset.f); return; }
    var t = target(e.target); if (!t || t === target(e.relatedTarget)) return;
    lastHover = now; play('tick');
  }, { passive: true });

  // scrolling winds the film: a very soft ratchet click every 140px
  var wound = scrollY;
  addEventListener('scroll', function(){
    var y = scrollY; if (Math.abs(y - wound) < 140) return;
    wound = y; play('wind');
  }, { passive: true });
  document.addEventListener('visibilitychange', function(){
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });

  // ---- the tag ----
  var css = ''
    + '.snd{position:fixed;left:14px;bottom:14px;z-index:60;display:inline-flex;align-items:center;gap:7px;padding:6px 12px 5px 9px;border:0;cursor:pointer;'
    + 'background:#EDEFEA;color:#141B18;font:400 1.25rem/1 "Nanum Pen Script","Architects Daughter","Comic Sans MS",cursive;transform:rotate(-2.5deg);'
    + 'box-shadow:0 1px 0 rgba(20,27,24,.18),0 4px 10px -4px rgba(20,27,24,.35);border-radius:2px;transition:transform .2s ease}'
    + '.snd::before{content:"";position:absolute;left:50%;top:-7px;width:30px;height:12px;margin-left:-15px;background:rgba(169,198,182,.75);transform:rotate(4deg)}'
    + '.snd:hover{transform:rotate(0deg) translateY(-1px)}'
    + '.snd:focus-visible{outline:2px solid #3D6A58;outline-offset:3px}'
    + '.snd svg{width:20px;height:18px;flex:none;overflow:visible}'
    + '.snd svg path{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
    + '.snd .w{opacity:0;transition:opacity .2s}.snd .x{transition:opacity .2s}'
    + '.snd[aria-pressed="true"] .w{opacity:1}.snd[aria-pressed="true"] .x{opacity:0}'
    + '.snd[aria-pressed="true"] .lbl{background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 10\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M2 6C30 3 60 8 98 4\' fill=\'none\' stroke=\'%233D6A58\' stroke-width=\'2.4\' stroke-linecap=\'round\' vector-effect=\'non-scaling-stroke\'/%3E%3C/svg%3E") left 100%/100% .3em no-repeat}'
    + '.snd.top{left:auto;bottom:auto;right:14px;top:18px;transform:rotate(2deg)}'
    + '@media (max-width:600px){.snd{left:10px;bottom:10px;font-size:1.1rem;padding:5px 10px 4px 8px}.snd.top{left:auto;bottom:auto;right:10px;top:16px}}'
    + '@media (prefers-reduced-motion:reduce){.snd,.snd .w,.snd .x{transition:none}}'
    + '@media print{.snd{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // index and 404 don't load the handwriting font, so fetch it for the tag
  if (!document.querySelector('link[href*="Nanum+Pen+Script"]')) {
    var fl = document.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap'; document.head.appendChild(fl);
  }

  var b = document.createElement('button');
  b.type = 'button'; b.className = 'snd' + (pos === 'top' ? ' top' : '');
  b.innerHTML = '<svg viewBox="0 0 20 18" aria-hidden="true">'
    + '<path d="M2.2 6.6 5.6 6.4 10 2.3 10.3 15.8 5.7 11.7 2.1 11.5Z"/>'
    + '<path class="w" d="M13 6.2c1.2 1.6 1.2 4 .1 5.7M15.6 3.8c2.3 2.8 2.3 7.4.1 10.3"/>'
    + '<path class="x" d="M13.4 6.6 17.6 11.4M17.4 6.4 13.5 11.6"/></svg><span class="lbl"></span>';
  var lbl = b.querySelector('.lbl');
  function show(){ b.setAttribute('aria-pressed', on ? 'true' : 'false'); lbl.textContent = on ? 'sound on' : 'sound off'; b.title = on ? 'Turn sound off' : 'Turn sound on'; }
  show();
  b.addEventListener('click', function(){
    on = !on; show();
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    if (on) { if (!setup()) return; ctx.resume().then(function(){ S.toggle(ctx.currentTime + .005); startAmbient(); }, function(){}); }
    else if (ctx) { S.toggle(ctx.currentTime + .005); stopAmbient(); }
  });
  function mount(){ if (fine.matches) { document.body.appendChild(b); dodge(); } }

  // near the bottom of a page the tag would sit on the footer's © line, so it rises
  // just enough to clear whatever © line is on screen and settles back as you scroll up
  var lifting = 0;
  function lift(){
    lifting = 0; if (pos === 'top' || !b.isConnected) return;
    var gap = parseFloat(getComputedStyle(b).bottom) || 14, up = 0, tb = b.offsetLeft + b.offsetWidth;
    document.querySelectorAll('footer span, .foot span, .sf-base span').forEach(function(el){
      if (el.textContent.indexOf('\u00a9') < 0 || !el.offsetParent) return;
      var r = el.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0 || r.left > tb + 8) return;
      up = Math.max(up, innerHeight - gap - (r.top - 10));
    });
    b.style.translate = up > 0 ? '0 ' + (-Math.round(up)) + 'px' : '';
  }
  function dodge(){
    var go = function(){ if (!lifting) lifting = requestAnimationFrame(lift); };
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); addEventListener('hashchange', go);
    setTimeout(go, 300); go();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  window.SND = { play: play, isOn: function(){ return on; } };
})();
