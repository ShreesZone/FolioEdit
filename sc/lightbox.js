/* Folio lightbox: any image or video in a page can be opened full view.
   Hover shows an expand chip; click opens; click outside, the X or Esc closes.
   Tall images (landing pages) open fit to width and scroll. */
(function(){
  if (window.__folioLB) return; window.__folioLB = true;
  var css = ''
  + '.flb-chip{position:fixed;z-index:85;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.94);color:#1E2226;display:grid;place-items:center;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .3s ease,transform .45s cubic-bezier(.34,1.56,.64,1);box-shadow:0 10px 26px -12px rgba(30,34,38,.55);}'
  + '.flb-chip.on{opacity:1;transform:none;}'
  + '.flb-chip svg,.flb-x svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}'
  + '.flb{position:fixed;inset:0;z-index:300;}'
  + '.flb-bg{position:absolute;inset:0;background:rgba(24,27,30,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0;transition:opacity .45s ease;}'
  + '.flb.open .flb-bg{opacity:1;}'
  + '.flb-scroll{position:absolute;inset:0;overflow:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;align-items:center;justify-content:center;padding:64px 4vw 32px;box-sizing:border-box;}'
  + '.flb.tall .flb-scroll{overflow:auto;align-items:flex-start;align-items:safe center;}'
  + '.flb-media{display:block;max-width:92vw;max-height:calc(100vh - 128px);object-fit:contain;width:auto;height:auto;border-radius:12px;box-shadow:0 40px 90px -30px rgba(0,0,0,.6);transform-origin:0 0;background:#fff;cursor:default;}'
  + '.flb.tall .flb-media{width:min(1100px,92vw);max-height:none;border-radius:10px;}'
  + 'video.flb-media{background:#000;}'
  + '.flb-x{position:fixed;top:18px;right:18px;z-index:2;width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#1E2226;display:grid;place-items:center;cursor:pointer;opacity:0;transform:scale(.7);transition:opacity .3s ease .1s,transform .5s cubic-bezier(.34,1.56,.64,1) .1s;}'
  + '.flb.open .flb-x{opacity:1;transform:none;}'
  + '.flb-x:hover{transform:rotate(90deg);}'
  + '.flb-x:focus-visible{outline:2px solid #fff;outline-offset:3px;}'
  + '.flb-tip{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2;font:400 13px/18px "Mabry Pro","Inter",sans-serif;color:rgba(255,255,255,.75);opacity:0;transition:opacity .4s ease .4s;pointer-events:none;white-space:nowrap;}'
  + '.flb.open .flb-tip{opacity:1;}';
  var st = document.createElement('style'); st.id = 'flb-style'; st.textContent = css; document.head.appendChild(st);

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var EXCL = 'a,button,[data-nav],[onclick],nav,header,footer,.global-header,.site-bar,.side-nav,#loader,.ci-card,.next-card,.hm-tile,.hm-tcard,.ax-zoom,.ax-lightbox,.sc-pov,.flb,[data-nolb],.lit-pop,.transition,label,.sc-deep,.sc-dov';
  var hoverable = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  function srcOf(el){ return el.currentSrc || el.getAttribute('src') || el.getAttribute('data-src') || ''; }
  function eligible(el){
    if (!el || (el.tagName !== 'IMG' && el.tagName !== 'VIDEO')) return false;
    if (!el.closest('.page') || el.closest(EXCL)) return false;
    if (el.hasAttribute('data-nolb')) return false;
    if (el.tagName === 'IMG' && (el.getAttribute('alt') === '' || !srcOf(el))) return false;
    var r = el.getBoundingClientRect(); if (r.width < 110 || r.height < 70) return false;
    var cs = getComputedStyle(el); if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < .2) return false;
    return true;
  }

  /* hover chip */
  var chip = document.createElement('span'); chip.className = 'flb-chip'; chip.innerHTML = ICON; chip.setAttribute('aria-hidden','true');
  document.body.appendChild(chip);
  var hovered = null, raf = 0;
  function place(el){
    var r = el.getBoundingClientRect();
    var vt = Math.max(r.top, 0), vr = Math.min(r.right, innerWidth);
    chip.style.left = (vr - 50) + 'px'; chip.style.top = (vt + 12) + 'px';
  }
  function track(){ if (!hovered) return; place(hovered); raf = requestAnimationFrame(track); }
  if (hoverable){
    document.addEventListener('pointerover', function(e){
      var el = e.target;
      if (el === hovered) return;
      if (eligible(el)){ hovered = el; el.style.cursor = 'zoom-in'; place(el); chip.classList.add('on'); cancelAnimationFrame(raf); raf = requestAnimationFrame(track); }
    }, true);
    document.addEventListener('pointerout', function(e){
      if (hovered && e.target === hovered && !(e.relatedTarget && hovered.contains(e.relatedTarget))){ hovered = null; chip.classList.remove('on'); cancelAnimationFrame(raf); }
    }, true);
  } else {
    /* touch: a brief hint the first time an image settles in view */
    var seen = new WeakSet(), hintT = 0;
    var hio = new IntersectionObserver(function(es){
      es.forEach(function(en){
        var el = en.target;
        if (!en.isIntersecting || en.intersectionRatio < .7 || seen.has(el) || !eligible(el)) return;
        seen.add(el); hovered = el; place(el); chip.classList.add('on'); cancelAnimationFrame(raf); raf = requestAnimationFrame(track);
        clearTimeout(hintT); hintT = setTimeout(function(){ chip.classList.remove('on'); hovered = null; cancelAnimationFrame(raf); }, 1500);
      });
    }, { threshold:[0, .7] });
    var scan = function(){ document.querySelectorAll('.page img, .page video').forEach(function(el){ if (!el.__flbObs){ el.__flbObs = 1; hio.observe(el); } }); };
    scan(); setTimeout(scan, 2500); new MutationObserver(function(){ clearTimeout(scan.t); scan.t = setTimeout(scan, 300); }).observe(document.body, { childList:true, subtree:true });
  }

  /* overlay */
  var box = null, srcEl = null, wasPlaying = false, lastFocus = null;
  function rectToTransform(from, to){
    var sx = from.width / to.width, sy = from.height / to.height;
    return 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + sx + ',' + sy + ')';
  }
  function open(el){
    if (box) return;
    srcEl = el; lastFocus = document.activeElement;
    chip.classList.remove('on'); hovered = null;
    var isVid = el.tagName === 'VIDEO';
    var nw = isVid ? (el.videoWidth || el.clientWidth) : (el.naturalWidth || el.clientWidth);
    var nh = isVid ? (el.videoHeight || el.clientHeight) : (el.naturalHeight || el.clientHeight);
    var fitW = Math.min(innerWidth * .92, 1100), fitH = innerHeight - 110;
    var tall = !isVid && (el.hasAttribute('data-lb-tall') || (nh / nw) > 2.2);
    box = document.createElement('div'); box.className = 'flb' + (tall ? ' tall' : '');
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label', (el.getAttribute('alt') || el.getAttribute('aria-label') || 'Image') + ', full view');
    box.innerHTML = '<div class="flb-bg"></div><div class="flb-scroll"></div><button class="flb-x" type="button" aria-label="Close">' + X + '</button>' + (tall ? '<p class="flb-tip">Scroll to see the whole page</p>' : '');
    var media;
    if (isVid){
      media = document.createElement('video'); media.muted = true; media.loop = true; media.playsInline = true; media.setAttribute('playsinline',''); media.autoplay = true;
      media.src = srcOf(el); if (el.poster) media.poster = el.poster;
      try { media.currentTime = el.currentTime || 0; } catch(e){}
      wasPlaying = !el.paused; el.pause();
      media.setAttribute('aria-label', el.getAttribute('aria-label') || 'Video');
    } else {
      media = document.createElement('img'); media.src = el.getAttribute('data-lb-src') || srcOf(el); media.alt = el.getAttribute('alt') || '';
    }
    media.className = 'flb-media';
    if (!isVid && !tall){ var natW = el.getAttribute('data-lb-src') ? 0 : nw; if (natW) media.style.maxWidth = 'min(92vw,' + natW + 'px)'; }
    box.querySelector('.flb-scroll').appendChild(media);
    document.body.appendChild(box);
    document.documentElement.style.overflow = 'hidden';
    var from = el.getBoundingClientRect();
    var go = function(){
      var to = media.getBoundingClientRect();
      if (to.width && from.width){
        var target = to;
        if (tall){ var h = Math.min(to.height, to.width * (from.height / from.width)); target = { left:to.left, top:to.top, width:to.width, height:h }; media.style.transform = 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + (from.width / to.width) + ')'; }
        else media.style.transform = rectToTransform(from, target);
        media.style.opacity = '.4';
        media.getBoundingClientRect();
        media.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1), opacity .35s ease';
        media.style.transform = 'none'; media.style.opacity = '1';
      }
      box.classList.add('open');
      if (isVid){ var p = media.play(); if (p && p.catch) p.catch(function(){}); }
      box.querySelector('.flb-x').focus({ preventScroll:true });
    };
    if (isVid || media.complete) requestAnimationFrame(go); else { media.onload = function(){ requestAnimationFrame(go); }; setTimeout(function(){ if (!box.classList.contains('open')) go(); }, 600); }
    box.addEventListener('click', function(e){ if (e.target.closest('.flb-media') ) return; close(); });
    box.querySelector('.flb-x').addEventListener('click', function(e){ e.stopPropagation(); close(); });
  }
  function close(){
    if (!box) return;
    var b = box, media = b.querySelector('.flb-media'), el = srcEl; box = null;
    var to = media.getBoundingClientRect(), from = el.getBoundingClientRect();
    var visible = from.bottom > 0 && from.top < innerHeight && from.width > 0;
    b.classList.remove('open');
    media.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), opacity .4s ease';
    if (visible && !b.classList.contains('tall')) media.style.transform = rectToTransform(from, to);
    else media.style.transform = 'scale(.96)';
    media.style.opacity = '0';
    setTimeout(function(){ b.remove(); }, 480);
    document.documentElement.style.overflow = '';
    if (el.tagName === 'VIDEO'){
      try { if (media.currentTime) el.currentTime = media.currentTime; } catch(e){}
      if (wasPlaying && visible){ var p = el.play(); if (p && p.catch) p.catch(function(){}); }
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll:true });
  }
  document.addEventListener('click', function(e){
    var el = e.target;
    if (box || !eligible(el)) return;
    e.preventDefault(); e.stopPropagation(); open(el);
  }, true);
  document.addEventListener('keydown', function(e){
    if (!box) return;
    if (e.key === 'Escape'){ e.preventDefault(); close(); }
    if (e.key === 'Tab'){ e.preventDefault(); box.querySelector('.flb-x').focus(); }
  });
  window.folioLightbox = { open:open, close:close };
})();
