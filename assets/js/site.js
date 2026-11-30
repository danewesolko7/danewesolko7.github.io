// Site script: the mobile menu, cookie consent, external links in a new tab, and no widows (a last line holding a single word).

// Mobile menu: toggle, close on link click / Escape / resize to desktop.
(function(){
  var toggle = document.getElementById('navtoggle');
  var nav = document.getElementById('topnav');
  if(!toggle || !nav) return;
  var desktop = window.matchMedia('(min-width:1024px)');

  function setOpen(open){
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', function(){
    setOpen(!nav.classList.contains('open'));
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ setOpen(false); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && nav.classList.contains('open')){
      setOpen(false);
      toggle.focus();
    }
  });
  desktop.addEventListener('change', function(){ setOpen(false); });
})();

// Cookie consent: Google Analytics loads only after "Accept". The choice is kept in
// localStorage; "Cookie settings" (footer) shows the banner again. Declining after
// accepting turns Analytics off and deletes its cookies.
(function(){
  var banner = document.getElementById('consent');
  if(!banner) return;
  var id = banner.getAttribute('data-ga');
  var KEY = 'consent';
  var loaded = false;

  function stored(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function store(v){ try { localStorage.setItem(KEY, v); } catch(e){} }

  function loadAnalytics(){
    window['ga-disable-' + id] = false;
    if(loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }
  function stopAnalytics(){
    window['ga-disable-' + id] = true;
    var host = location.hostname;
    document.cookie.split(';').forEach(function(c){
      var name = c.split('=')[0].trim();
      if(name.indexOf('_ga') !== 0) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function(d){
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  // While the banner shows, keep page content (and anything focused) clear of it.
  function reserve(){
    var h = banner.hidden ? 0 : banner.offsetHeight + 32;
    document.documentElement.style.scrollPaddingBottom = h ? h + 'px' : '';
    document.body.style.paddingBottom = h ? h + 'px' : '';
  }
  function show(){ banner.hidden = false; reserve(); }
  function hide(){ banner.hidden = true; reserve(); }
  window.addEventListener('resize', reserve);

  banner.querySelectorAll('[data-consent]').forEach(function(b){
    b.addEventListener('click', function(){
      var v = b.getAttribute('data-consent');
      store(v);
      if(v === 'granted') loadAnalytics(); else stopAnalytics();
      hide();
    });
  });
  document.querySelectorAll('[data-consent-settings]').forEach(function(b){
    b.addEventListener('click', function(){
      show();
      banner.querySelector('[data-consent="granted"]').focus();
    });
  });

  var choice = stored();
  if(choice === 'granted') loadAnalytics();
  else if(choice !== 'denied') show();
})();

// External links (case studies, articles, social profiles) open in a new tab.
// Screen readers hear "(opens in a new tab)" so the change of context isn't a surprise.
(function(){
  document.querySelectorAll('a[href]').forEach(function(a){
    if(!/^https?:$/.test(a.protocol) || a.hostname === location.hostname) return;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    var note = document.createElement('span');
    note.className = 'visually-hidden';
    note.textContent = ' (opens in a new tab)';
    a.appendChild(note);
  });
})();

// Contact form: show that it's sending, and if the form service hasn't answered
// in 15 seconds, show the email address so the visitor isn't left waiting.
(function(){
  document.querySelectorAll('form').forEach(function(form){
    var status = form.querySelector('[data-form-status]');
    var btn = form.querySelector('button[type=submit]');
    if(!status || !btn) return;
    var label = btn.textContent, timer;
    function reset(){
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = label;
    }
    form.addEventListener('submit', function(){
      status.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      timer = setTimeout(function(){ reset(); status.hidden = false; }, 15000);
    });
    // Coming back with the Back button (e.g. from the thanks page) restores
    // the page mid-send, timer included; start it fresh instead.
    window.addEventListener('pageshow', function(e){
      if(!e.persisted) return;
      reset();
      status.hidden = true;
    });
  });
})();

// No widows: join the last two words of each text block with a no-break space,
// so a block never ends with one word alone on its last line. A join is undone
// where the pair is too wide for its column (big headlines in narrow cards), and
// checked again when the window is resized. CSS text-wrap helps where supported
// (base.css), and the text reads normally if this script doesn't run.
(function(){
  var blocks = 'h1,h2,h3,h4,p,li,dt,dd,figcaption,label,.btn,.post__title,.post__summary';
  var joins = [];
  document.querySelectorAll(blocks).forEach(function(el){
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n){
        if(!n.textContent.trim()) return NodeFilter.FILTER_SKIP;
        if(n.parentElement.closest('.visually-hidden, [aria-hidden="true"], script, style')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var last = null, n;
    while((n = walker.nextNode())) last = n;
    if(!last) return;
    var text = last.textContent;
    var m = text.match(/(\S+)[ \t\n\r]+(\S+)(\s*)$/);
    if(!m) return;
    joins.push({ el: el, node: last, open: text, joined: text.slice(0, m.index) + m[1] + '\u00A0' + m[2] + m[3] });
  });

  function overflows(el){
    for(var e = el; e && e !== document.body; e = e.parentElement){
      if(e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') return true;
      if(getComputedStyle(e).display !== 'inline') break;
    }
    return false;
  }
  function apply(){
    joins.forEach(function(j){ j.node.textContent = j.joined; });
    joins.forEach(function(j){ if(overflows(j.el)) j.node.textContent = j.open; });
  }
  apply();
  var timer;
  window.addEventListener('resize', function(){
    clearTimeout(timer);
    timer = setTimeout(apply, 150);
  });
})();
