// The site footer ("Let's work together"), shared by every page except the
// homepage title card and portfolio.html, which has its own #contact section.
// Links are root-relative so it also works on the 404 page.
(function(){
  var css = ''
    + '.site-foot{background:#141B18;color:#EDEFEA;font-family:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}'
    + '.site-foot .sf-wrap{max-width:1240px;margin:0 auto;padding:clamp(40px,5vw,64px) clamp(16px,4vw,48px) 24px;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:20px 48px;align-items:end}'
    + '.site-foot .sf-lead{display:grid;gap:12px;grid-row:span 2}'
    + '.site-foot h2{color:#EDEFEA;margin:0;font:400 clamp(2.2rem,4.6vw,3.6rem)/.95 "EB Garamond","Adobe Garamond Pro",Garamond,Georgia,serif;letter-spacing:-.02em}'
    + '.site-foot h2 em{font-style:normal;color:inherit;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 200 20\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M3 12C42 5 84 15 122 9S180 6 197 10\' fill=\'none\' stroke=\'%23A9C6B6\' stroke-width=\'3.2\' stroke-linecap=\'round\' vector-effect=\'non-scaling-stroke\'/%3E%3Cpath d=\'M14 16C66 11 132 16 188 12\' fill=\'none\' stroke=\'%23A9C6B6\' stroke-width=\'1.8\' stroke-linecap=\'round\' opacity=\'.55\' vector-effect=\'non-scaling-stroke\'/%3E%3C/svg%3E") left 100%/100% .28em no-repeat;padding-bottom:.08em}'
    + '.site-foot p{margin:0;max-width:44ch;font-size:1rem;line-height:1.6;color:#EDEFEA;opacity:.8}'
    + '.site-foot .sf-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}'
    + '.site-foot .sf-btn{display:inline-flex;align-items:center;padding:13px 24px;border:1px solid #EDEFEA;border-radius:999px;color:#EDEFEA;text-decoration:none;font-size:.95rem;font-weight:500;transition:background .25s,border-color .25s,color .25s}'
    + '.site-foot .sf-btn.solid{background:#EDEFEA;color:#141B18}'
    + '.site-foot .sf-btn:hover{background:#A9C6B6;border-color:#A9C6B6;color:#141B18}'
    + '.site-foot .sf-email{color:inherit;font-size:1rem;opacity:.85;user-select:all}'
    + '.site-foot .sf-copy{background:none;border:0;color:inherit;font:500 .85rem inherit;font-family:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.7;padding:4px}'
    + '.site-foot .sf-copy:hover{opacity:1}'
    + '.site-foot .sf-base{grid-column:1/-1;margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding-top:24px;border-top:1px solid rgba(237,239,234,.2)}'
    + '.site-foot .sf-base span{font-size:.88rem;font-weight:500;letter-spacing:.02em;color:rgba(237,239,234,.6)}'
    + '.site-foot .sf-top{font:500 .95rem inherit;font-family:inherit;padding:12px 24px;border:0;border-radius:999px;background:#EDEFEA;color:#141B18;cursor:pointer;transition:opacity .25s}'
    + '.site-foot .sf-top:hover{opacity:.8}'
    + '.site-foot :focus-visible{outline:2px solid #A9C6B6;outline-offset:4px}'
    + '@media (max-width:760px){.site-foot .sf-wrap{grid-template-columns:1fr}.site-foot .sf-lead{grid-row:auto}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var f = document.createElement('footer');
  f.className = 'site-foot';
  f.id = 'contact';
  f.innerHTML = '<div class="sf-wrap">'
    + '<div class="sf-lead"><h2><em>Let\'s work together</em></h2><p>Hiring a brand, PR or design intern for Summer 2027? I\'d love to hear about it.</p></div>'
    + '<div class="sf-row"><a class="sf-btn solid" href="/resume.pdf" download="Thanida-Boonkangvan-Resume.pdf">Download my resume ↓</a><a class="sf-btn" href="https://www.linkedin.com/in/thanidabkv">LinkedIn ↗</a></div>'
    + '<div class="sf-row"><a class="sf-email" href="mailto:thanidabkv@gmail.com">thanidabkv@gmail.com</a><button class="sf-copy" type="button">Copy</button></div>'
    + '<div class="sf-base"><span>© 2026 Thanida Boonkangvan</span><button class="sf-top" type="button">Back to top</button></div>'
    + '</div>';
  document.body.appendChild(f);

  f.querySelector('.sf-top').addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  f.querySelector('.sf-copy').addEventListener('click', function(){
    var b = this, t = 'thanidabkv@gmail.com';
    function done(){ if (window.SND) SND.play('stamp'); b.textContent = 'Copied'; setTimeout(function(){ b.textContent = 'Copy'; }, 1600); }
    try { navigator.clipboard.writeText(t).then(done, function(){}); } catch(e){}
  });
})();
