// No single word left hanging on the last line of a paragraph.
// Joins the last two words of every text block with a non-breaking space,
// so they wrap together. Runs on load and again when pages add text (projects, reel, board).
(function(){
  var SKIP = 'script,style,svg,textarea,input,select,code,pre,[contenteditable],[aria-hidden="true"]';
  var blockCache = new WeakMap();

  function isInline(el){
    var d = blockCache.get(el);
    if (d === undefined){ d = getComputedStyle(el).display; blockCache.set(el, d); }
    return d.indexOf('inline') === 0 || d === 'contents';
  }
  function blockOf(node){
    var el = node.parentElement;
    while (el && el !== document.body && isInline(el)) el = el.parentElement;
    return el;
  }

  // short units that read wrong when a line splits them
  var NB = '\u00A0', PAIRS = [
    [/(\S) \((?=[^()]{1,14}\))/g, '$1' + NB + '('],                                   // Chinese (elementary), Thai (native)
    [/([A-Za-z]{2,}) ((?:\d[\d,.]*[+×%]?|[A-Z]{1,4}\d+))(?=[\s,.;:)!?'’]|$)/g, '$1' + NB + '$2'], // Microsoft 365, Nikon FM2, Summer 2027, PRL 214
    [/(\d[\d,.]*[+×%]) (?=\S)/g, '$1' + NB],                                            // 300+ libraries, 65× views
    [/(\d) (?=[฿$€£])/g, '$1' + NB],                                                    // 20,000 ฿
    [/(\S) & /g, '$1' + NB + '& ']                                                       // PR & design: the & stays with its word
  ];
  function keep(node){
    var t = node.data, u = t;
    for (var i = 0; i < PAIRS.length; i++) u = u.replace(PAIRS[i][0], PAIRS[i][1]);
    if (u !== t) node.data = u;
  }

  function run(){
    blockCache = new WeakMap();
    var last = new Map();
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n){
        if (!/\S/.test(n.data)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = tw.nextNode())){
      keep(n);
      var b = blockOf(n);
      if (b) last.set(b, n);               // the last text node wins for each block
    }
    var changed = [];
    last.forEach(function(node, block){
      var before = node.data;
      if ((block.textContent.match(/\S+/g) || []).length < 4) return;   // short labels wrap the way they're styled
      var ws = getComputedStyle(block).whiteSpace;
      if (ws === 'nowrap' || ws === 'pre') return;
      var t = node.data;
      // the last two words: "... word1 word2" (word2 may carry trailing punctuation/space)
      var m = t.match(/(\S+)([ \t\n]+)(\S+\s*)$/);
      if (!m) {
        // one word in this node, e.g. " project." after a link: join on its leading space
        var m2 = t.match(/^([ \t\n]+)(\S+\s*)$/);
        if (m2 && m2[2].trim().length <= 14){ node.data = ' ' + m2[2]; changed.push([node, before, block]); }
        return;
      }
      if ((m[1] + m[3]).trim().length > 24) return;   // too long to keep together on a phone
      node.data = t.slice(0, t.length - m[0].length) + m[1] + ' ' + m[3];
      changed.push([node, before, block]);
    });
    // if keeping two big words together pushes past the edge (large headings on phones), let them wrap
    changed.forEach(function(c){
      if (c[2].scrollWidth > c[2].clientWidth + 1) c[0].data = c[1];
    });
  }

  var timer;
  function soon(){ clearTimeout(timer); timer = setTimeout(run, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  addEventListener('load', soon);
  new MutationObserver(function(list){
    for (var i = 0; i < list.length; i++){ if (list[i].type === 'childList' && list[i].addedNodes.length){ soon(); return; } }
  }).observe(document.documentElement, {childList:true, subtree:true});
})();
