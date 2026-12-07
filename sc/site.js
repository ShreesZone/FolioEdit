/* case index: a click anywhere on a card opens its case study */
(function(){
  document.addEventListener('click', function(e){
    var card = e.target.closest && e.target.closest('#page-caseindex .ci-card');
    if (!card || e.target.closest('a,button')) return;
    var link = card.querySelector('.ci-readmore, a[data-nav]');
    if (link){ e.preventDefault(); link.click(); }
  });
})();

/* onward: a previous case study card sits to the left of the next one on wide screens */
(function(){
  var CASES = {
    adcb:      { title:'Designing a Loyalty Ecosystem That Drives Repeat Engagement for ADCB', brand:'ADCB TouchPoints, UAE', ink:'#C2117C', fill:'#5C0F52' },
    c3pay:     { title:'C3Pay: Face ID for the Frontline', brand:'C3Pay by Edenred, UAE', ink:'#1E7A5A', fill:'#1E2226' },
    starclubs: { title:'Building the Luxury Experience the Brand Deserved', brand:'StarClubs, China', ink:'#8A6A2F', fill:'#1E2226' }
  };
  var ORDER = ['adcb','c3pay','starclubs'];
  var PAGE_OF = { 'page-case':'c3pay', 'page-adcb':'adcb', 'page-starclubs':'starclubs' };
  var art = {};
  function grab(){
    document.querySelectorAll('[data-nextslot] .next-case').forEach(function(card){
      var k = card.dataset.nav; if (!k || art[k] && art[k].photo) return;
      var ph = card.querySelector('.next-photo'), lg = card.querySelector('.next-logo');
      art[k] = { photo: ph ? ph.innerHTML : '', logo: lg ? lg.outerHTML : '' };
    });
    var pick = function(k, sel){ if (art[k] && art[k].photo) return; var im = document.querySelector(sel); if (im) art[k] = { photo:'<img src="' + (im.currentSrc || im.src) + '" alt="">', logo:(art[k] && art[k].logo) || '' }; };
    pick('starclubs', '#page-starclubs .hero-image img');
    pick('c3pay', '#projStage .hm-tile[data-nav="c3pay"] img');
    pick('adcb', '#projStage .hm-tile[data-nav="adcb"] img');
  }
  grab();
  function seen(){ try { return JSON.parse(sessionStorage.getItem('seenCases') || '[]'); } catch(e){ return []; } }
  function addPrev(pageId){
    var cur = PAGE_OF[pageId]; if (!cur) return;
    var pg = document.getElementById(pageId); if (!pg) return;
    var slot = pg.querySelector('[data-nextslot]'); if (!slot){ var nc = pg.querySelector('.next-case:not(.is-prev)'); slot = nc ? nc.parentElement : null; if (slot && slot.classList.contains('sc-onward')) slot = slot.parentElement; } if (!slot) return;
    var old = slot.querySelector('.sc-onward');
    if (old){ var keep = old.querySelector('.next-case:not(.is-prev), .arc-tile, .arc-card'); if (keep) slot.appendChild(keep); old.remove(); }
    if (innerWidth < 901) return;
    var nextEl = slot.querySelector('.next-case, .arc-tile, .arc-card'); if (!nextEl) return;
    var nextKey = nextEl.classList.contains('next-case') ? nextEl.dataset.nav : null;
    /* previous: the case read before this one, otherwise the one before it in the list */
    var s = seen().filter(function(k){ return k !== cur && k !== nextKey && CASES[k]; });
    var prev = s.length ? s[s.length - 1] : null;
    if (!prev){ var i = ORDER.indexOf(cur); for (var n = 1; n < ORDER.length; n++){ var k = ORDER[(i - n + ORDER.length) % ORDER.length]; if (k !== cur && k !== nextKey){ prev = k; break; } } }
    if (!prev) return;
    grab();
    var d = CASES[prev], a = art[prev] || { photo:'', logo:'' };
    var wrap = document.createElement('div'); wrap.className = 'sc-onward';
    wrap.innerHTML = '<a class="next-case is-prev reveal in" href="#" data-nav="' + prev + '" style="--btn-fill:' + d.fill + '; --brand-ink:' + d.ink + '; text-decoration:none; color:inherit;">' +
      '<div class="next-copy">' + a.logo + '<h2 class="next-title display">' + d.title + '</h2><p class="next-brand">Brand: ' + d.brand + '</p>' +
      '<div class="next-foot"><span class="btn">Previous Case Study</span></div></div><div class="next-photo">' + a.photo + '</div></a>';
    slot.insertBefore(wrap, nextEl); wrap.appendChild(nextEl);
    wrap.querySelector('.is-prev').addEventListener('click', function(e){ e.preventDefault(); if (window.goTo) window.goTo(prev); });
  }
  var orig = window.renderNextCard;
  if (typeof orig === 'function'){
    window.renderNextCard = function(pageId){ orig(pageId); try { addPrev(pageId); } catch(e){} };
  }
  /* first paint: whichever case page is open now */
  var act = document.querySelector('.page.active'); if (act) try { addPrev(act.id); } catch(e){}
  var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ var a2 = document.querySelector('.page.active'); if (a2) try { addPrev(a2.id); } catch(e){} }, 200); });
})();

/* contact: hero content drifts up and fades as the booking section rises over it */
(function(){
  var page = document.getElementById('page-contact'); if (!page) return;
  var wrap = page.querySelector('.contact-wrap'); if (!wrap) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var tick = false;
  function run(){
    tick = false;
    if (!page.classList.contains('active')) return;
    var y = Math.max(0, Math.min(scrollY, innerHeight));
    var k = y / innerHeight;
    [].forEach.call(wrap.children, function(el){ el.style.transform = 'translate3d(0,' + (-y * 0.35).toFixed(1) + 'px,0)'; el.style.opacity = (1 - k * 1.1).toFixed(3); });
  }
  addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(run); } }, { passive:true });
  new MutationObserver(run).observe(page, { attributes:true, attributeFilter:['class'] });
})();

/* home FAQ: while an answer is open and on screen, the footer bar steps aside,
   and the page eases down just enough for the whole answer to be read */
(function(){
  var grid = document.getElementById('faqGrid');
  if (!grid || typeof window.updateChrome !== 'function') return;
  var base = window.updateChrome;
  function openOnScreen(){
    var q = grid.querySelector('.hm-q.open'); if (!q) return false;
    var r = q.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }
  window.updateChrome = function(){
    base.apply(this, arguments);
    if (openOnScreen()){
      document.body.classList.add('bar-hide');
      document.body.classList.remove('bar-glass');
    }
  };
  grid.addEventListener('click', function(e){
    var head = e.target.closest && e.target.closest('.hm-q-head'); if (!head) return;
    var q = head.closest('.hm-q');
    setTimeout(function(){
      window.updateChrome();
      if (!q.classList.contains('open')) return;
      var body = q.querySelector('.hm-q-body');
      var bottom = head.getBoundingClientRect().bottom - 14 + 6 + body.offsetHeight;
      var room = window.innerHeight - 32;
      if (bottom > room) window.scrollBy({ top: bottom - room, behavior: 'smooth' });
    }, 30);
  });
})();

/* light protection: no right click save or dragging for pictures and videos,
   here and inside the prototype frames. Screenshots can't be blocked by any website. */
(function(){
  var MEDIA = 'img,video,picture,canvas,svg,.sc-phone,.sc-phone-frame,[style*="background-image"]';
  function guard(doc){
    if (!doc || doc.__folioGuard) return; doc.__folioGuard = true;
    doc.addEventListener('contextmenu', function(e){
      var t = e.target; if (t && t.closest && t.closest(MEDIA)) e.preventDefault();
    }, true);
    doc.addEventListener('dragstart', function(e){
      var t = e.target; if (t && t.closest && t.closest('img,video,picture,svg,a img')) e.preventDefault();
    }, true);
  }
  guard(document);
  function videos(root){
    (root || document).querySelectorAll('video').forEach(function(v){
      v.setAttribute('controlsList','nodownload noremoteplayback');
      v.setAttribute('disablePictureInPicture','');
    });
  }
  function frames(){
    document.querySelectorAll('iframe').forEach(function(f){
      try { var d = f.contentDocument; if (d && d.readyState !== 'loading'){ guard(d); videos(d); } } catch(e){}
      if (!f.__folioHook){ f.__folioHook = true; f.addEventListener('load', function(){ try { guard(f.contentDocument); videos(f.contentDocument); } catch(e){} }); }
    });
  }
  videos(); frames();
  var queued = false;
  new MutationObserver(function(){ if (queued) return; queued = true; setTimeout(function(){ queued = false; videos(); frames(); }, 400); }).observe(document.documentElement, { childList:true, subtree:true });
})();

/* purple screens on the landing page: header and footer hide completely,
   the header comes back while the pointer rests at the top right */
(function(){
  if (typeof window.updateChrome !== 'function') return;
  var base = window.updateChrome, peek = false;
  window.updateChrome = function(){
    base.apply(this, arguments);
    var b = document.body;
    if (b.classList.contains('hero-light')){
      b.classList.toggle('fe-peek', peek);
      if (!peek){ b.classList.add('nav-hide'); b.classList.remove('nav-glass'); }
      b.classList.add('bar-hide'); b.classList.remove('bar-glass');
    } else b.classList.remove('fe-peek');
  };
  document.addEventListener('mousemove', function(e){
    var p = e.clientY < 120 && e.clientX > innerWidth - 380;
    if (p !== peek){ peek = p; window.updateChrome(); }
  }, { passive:true });
})();

/* landing page, larger screens: sections glide over the one before,
   and scrolling settles gently on each viewport */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var wide = function(){ return innerWidth >= 1024; };
  var home = function(){ return document.body.classList.contains('is-home'); };
  var ids = ['heroSeq','hmProjects','hmTesti','hmFaq'];
  function els(){ return ids.map(function(i){ return document.getElementById(i); }); }

  /* slide over: the section being covered drifts slower and fades away */
  function glide(){
    var e = els(), vh = innerHeight, on = wide() && home();
    for (var i = 0; i < e.length - 1; i++){
      var a = e[i], b = e[i + 1]; if (!a || !b) continue;
      if (!on){ a.style.transform = ''; a.style.opacity = ''; continue; }
      var t = b.getBoundingClientRect().top, k = Math.min(1, Math.max(0, (vh - t) / vh));
      a.style.transform = k > 0 ? 'translate3d(0,' + (k * vh * .3).toFixed(1) + 'px,0)' : '';
      a.style.opacity = k > 0 ? (1 - k).toFixed(3) : '';
    }
  }
  var gq = false;
  addEventListener('scroll', function(){ if (!gq){ gq = true; requestAnimationFrame(function(){ gq = false; glide(); }); } }, { passive:true });
  addEventListener('resize', glide);

  /* gentle snap: when scrolling rests close to a viewport, it settles there */
  var stage = document.getElementById('stage');
  function points(){
    var pts = [], vh = innerHeight;
    if (stage && stage.offsetParent){
      var start = stage.getBoundingClientRect().top + scrollY, len = Math.max(1, stage.offsetHeight - vh);
      [0, .07, .30, .61, .785, 1].forEach(function(p){ pts.push(start + p * len); });
    }
    ['hmProjects','hmTesti','hmFaq'].forEach(function(id){
      var el = document.getElementById(id); if (el) pts.push(el.getBoundingClientRect().top + scrollY);
    });
    pts.push(document.documentElement.scrollHeight - vh);
    return pts;
  }
  var idle = 0, anim = 0, busy = false;
  function cancel(){ if (anim){ cancelAnimationFrame(anim); anim = 0; busy = false; } }
  ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){ addEventListener(ev, cancel, { passive:true }); });
  function settle(){
    if (!wide() || !home() || busy || document.body.classList.contains('nav-open')) return;
    var y = scrollY, vh = innerHeight, best = null, d = Infinity;
    points().forEach(function(p){ var x = Math.abs(p - y); if (x < d){ d = x; best = p; } });
    if (best === null || d < 2 || d > vh * .28) return;
    var from = y, to = best, t0 = performance.now(), dur = 520;
    busy = true;
    (function step(now){
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      scrollTo(0, from + (to - from) * e);
      if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; setTimeout(function(){ busy = false; }, 60); }
    })(t0);
  }
  addEventListener('scroll', function(){ if (busy) return; clearTimeout(idle); idle = setTimeout(settle, 160); }, { passive:true });
})();
