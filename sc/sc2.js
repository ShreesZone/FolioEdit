/* ==================== StarClubs case study, scoped ==================== */
(() => {
  const page = document.getElementById('page-starclubs');
  if (!page || !page.classList.contains('sc2')) return;
  const $ = s => page.querySelector(s), $$ = s => [...page.querySelectorAll(s)];
  /* reuse the site nav and back link from the earlier StarClubs page, keeping their listeners */
  { const old = document.getElementById('page-starclubs-old');
    if (old && !page.querySelector('.site-nav')){
      const nav = old.querySelector('.site-nav'), back = old.querySelector('.case-backrow');
      if (back) page.insertBefore(back, page.firstChild);
      if (nav) page.insertBefore(nav, page.firstChild);
    } }
  const pov = document.getElementById('scPov'); if (pov) document.body.appendChild(pov);

  const clamp01 = v => Math.max(0, Math.min(1, v));
  const lerp = (a,b,t) => a + (b-a)*t;
  const easeOut = t => 1 - Math.pow(1-t,3);
  const live = () => page.classList.contains('active') && page.offsetParent !== null;
  const phone = () => innerWidth < 768;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.height > 0; };

  /* split the quote into words so it arrives like speech */
  $$('[data-scwords]').forEach(p => {
    const words = p.textContent.trim().split(/\s+/);
    p.innerHTML = words.map((w, i) => '<span class="w" style="transition-delay:' + (0.25 + i * 0.07).toFixed(2) + 's">' + w + '</span>').join(' ');
  });

  /* arrivals: generic reveal plus section specific entrances */
  const io = new IntersectionObserver(es => {
    let i = 0;
    es.forEach(e => { if (!e.isIntersecting) return; if (e.target.classList.contains('reveal')) e.target.style.transitionDelay = Math.min(i++, 3) * 90 + 'ms'; e.target.classList.add('in'); io.unobserve(e.target); });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, #scQuote, #scInsights, #scTiles, #scStake, #scUse, #scEnjoy, #scLearn').forEach(el => io.observe(el));
  /* phones need less of themselves in view */
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io2.unobserve(e.target); } }), { threshold: 0.05 });
  ['#scPhones', '#scNight'].forEach(s => { const el = $(s); if (el) io2.observe(el); });

  /* moodboards arrive, then their notes pop on and stay; the Chosen tag follows on the landing pages */
  const moods = $('#scMoods'), lands = $('#scLands');
  let tipsAt = 0;
  if (moods) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); moods.classList.add('in'); setTimeout(() => { moods.classList.add('tips'); tipsAt = performance.now(); }, 900); }), { threshold: 0.3 }).observe(moods);
  if (lands) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); lands.classList.add('in');
    const wait = () => { if (!tipsAt) return setTimeout(wait, 200); const since = performance.now() - tipsAt; setTimeout(() => lands.classList.add('chosen'), Math.max(900, 1600 - since)); };
    wait(); }), { threshold: 0.3 }).observe(lands);

  /* numbers count up when they arrive */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; countIO.unobserve(e.target);
    const spans = e.target.querySelectorAll('[data-sccount]'); const t0 = performance.now();
    (function tick(now){ const k = Math.min(1, (now - t0) / 1600);
      spans.forEach(s => s.textContent = Math.round(parseFloat(s.dataset.sccount) * easeOut(k)));
      if (k < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: 0.4 });
  const glance = $('#scGlance'); if (glance) countIO.observe(glance);

  /* ---------- the coin loader, timed exactly from the Figma motion ---------- */
  const coinTile = $('#scCoin'), coinImg = $('#scCoinImg'), pct = $('#scPct');
  if (coinTile && coinImg){
    const bez = (x1,y1,x2,y2) => t => { let lo = 0, hi = 1, u = t; for (let i = 0; i < 24; i++){ u = (lo + hi) / 2; const x = 3*(1-u)*(1-u)*u*x1 + 3*(1-u)*u*u*x2 + u*u*u; if (x < t) lo = u; else hi = u; } return 3*(1-u)*(1-u)*u*y1 + 3*(1-u)*u*u*y2 + u*u*u; };
    const A = bez(.3333,.1261,.6667,.4595), B = bez(.3333,.2963,.6667,.6296), C = t => t;
    const ROT = [[0,0,A],[7,647.5,B],[8.3,866.875,B],[9.275,1072.539,B],[10.25,1329.619,B],[11.55,1758.086,B],[13.11,2400.786,C],[14.28,2936.37,null]];
    const PCT = [0,89,177,266,354,443,532,620,709,797,886,975,1063,1152,1241,1329,1418,1506,1595,1684,1772,1861,1949,2038,2127,2215,2304,2392,2481,2570,2658,2747,2835,2924,3013,3101,3190,3278,3367,3456,3544,3633,3722,3810,3899,3987,4076,4165,4253,4342,4430,4519,4608,4696,4785,4873,4962,5051,5139,5228,5316,5405,5494,5582,5671,5759,5848,5937,6025,6114,6203,6291,6380,6468,6557,6646,6734,6823,6911,7000,7260,7520,7780,8040,8300,8625,8950,9275,9763,10250,10467,10683,10900,11117,11333,11550,11940,12330,12720,13110];
    const CYCLE = 15.005, easeIn = bez(.42,0,1,1), easeIO = bez(.42,0,.58,1);
    const rotAt = t => { if (t >= 14.28) return 2936.37; for (let i = 0; i < ROT.length - 1; i++){ const [t0,v0,f] = ROT[i], [t1,v1] = ROT[i+1]; if (t < t1) return lerp(v0, v1, f((t - t0) / (t1 - t0))); } return 0; };
    let clock = 0, last = 0, running = false, rafId = 0, lastPct = -1;
    function frame(now){
      if (!running) return;
      clock = (clock + Math.min(0.05, (now - last) / 1000)) % CYCLE; last = now;
      const t = clock;
      const s = t < 13.435 ? 1 : t < 14.28 ? 1 - easeIn((t - 13.435) / 0.845) : 0;
      const o = t < 13.565 ? 1 : t < 14.28 ? 1 - easeIO((t - 13.565) / 0.715) : 0;
      const po = t < 13.435 ? 1 : t < 13.825 ? 1 - easeIO((t - 13.435) / 0.39) : 0;
      coinImg.style.transform = 'rotate(' + rotAt(t).toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      coinImg.style.opacity = o.toFixed(3);
      const ms = t * 1000; let n = 0; while (n < 99 && PCT[n + 1] <= ms) n++;
      if (n !== lastPct){ pct.textContent = (n + 1) + '%'; lastPct = n; }
      pct.style.opacity = po.toFixed(3);
      rafId = requestAnimationFrame(frame);
    }
    const play = () => { if (running || reduce) return; running = true; last = performance.now(); rafId = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(rafId); };
    new IntersectionObserver(es => es.forEach(e => (e.isIntersecting && live()) ? play() : stop()), { threshold: 0.35 }).observe(coinTile);
  }

  /* ---------- UI deep dive: each feature lights its number on the dashboard ---------- */
  const deep = $('#scDeep'), feats = $$('.sc-feat'), pins = $$('.sc-pin');
  let featIdx = -1, featTimer = 0, featHover = false;
  function setFeat(i){ featIdx = i; feats.forEach((f, k) => f.classList.toggle('on', k === i)); pins.forEach((p, k) => p.classList.toggle('on', k === i)); }
  function cycle(){ clearInterval(featTimer); featTimer = setInterval(() => { if (!featHover) setFeat((featIdx + 1) % feats.length); }, 2400); }
  if (deep){
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.3){ if (featIdx < 0) setFeat(0); cycle(); } else { clearInterval(featTimer); } }), { threshold: [0, 0.3, 0.6] }).observe(deep);
    feats.forEach((f, k) => { f.addEventListener('pointerenter', () => { featHover = true; setFeat(k); }); f.addEventListener('pointerleave', () => { featHover = false; }); });
  }

  /* the dashboard and its cards open together, full size */
  const dov = document.getElementById('scDov') || null;
  if (dov) document.body.appendChild(dov);
  function fitDov(){
    const panel = dov.querySelector('.sc-deep'); if (!panel) return;
    const stage = dov.querySelector('.sc-dov-stage'); stage.style.transform = 'none';
    let W = Math.min(1400, innerWidth * 0.94);
    if (innerWidth < 768){ panel.style.width = Math.max(W, 860) + 'px'; return; }
    const avail = innerHeight - 100;
    for (let i = 0; i < 3; i++){ panel.style.width = W + 'px'; const h = panel.offsetHeight; if (h <= avail) break; W = Math.max(640, W * avail / h - 8); }
    panel.style.width = W + 'px';
  }
  function openDov(){
    if (!dov || !deep) return;
    const stage = dov.querySelector('.sc-dov-stage'); stage.innerHTML = '';
    const copy = deep.cloneNode(true); copy.removeAttribute('id'); copy.removeAttribute('role'); copy.removeAttribute('tabindex'); copy.classList.remove('reveal');
    copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    stage.appendChild(copy);
    dov.hidden = false; document.documentElement.style.overflow = 'hidden'; fitDov();
    requestAnimationFrame(() => requestAnimationFrame(() => dov.classList.add('open')));
    dov.querySelector('.sc-pov-x').focus({ preventScroll: true });
  }
  function closeDov(){ if (!dov || dov.hidden) return; dov.classList.remove('open'); document.documentElement.style.overflow = ''; setTimeout(() => { dov.hidden = true; dov.querySelector('.sc-dov-stage').innerHTML = ''; }, 400); if (deep) deep.focus({ preventScroll: true }); }
  if (deep && dov){
    deep.addEventListener('click', openDov);
    deep.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openDov(); } });
    dov.addEventListener('click', e => { if (!e.target.closest('.sc-deep')) closeDov(); });
    dov.querySelector('.sc-pov-x').addEventListener('click', e => { e.stopPropagation(); closeDov(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dov.hidden) closeDov(); });
    addEventListener('resize', () => { if (!dov.hidden) fitDov(); });
  }

  /* ---------- B2B2C: one path through every step, drawn by scroll ---------- */
  const tl = $('#scTl');
  let tlLen = 0, tlPts = [];
  function buildTl(){
    if (!tl) return;
    const svg = tl.querySelector('svg'), base = svg.querySelector('.sc-tl-base'), run = svg.querySelector('.sc-tl-run');
    const box = tl.getBoundingClientRect(); svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    const steps = [...tl.querySelectorAll('.sc-step')];
    tlPts = steps.map(s => { const r = s.querySelector('i').getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, el: s }; });
    const em = tl.querySelector('.sc-tl-em'); if (em && steps[4]){ const r = steps[4].getBoundingClientRect(); em.style.left = (r.left - box.left) + 'px'; em.style.top = (r.top - box.top - (phone() ? 2 : 42)) + 'px'; }
    let d = 'M' + tlPts[0].x + ',' + tlPts[0].y;
    const R = 26;
    for (let i = 1; i < tlPts.length; i++){
      const a = tlPts[i-1], b = tlPts[i];
      if (Math.abs(a.y - b.y) < 2){ d += ' L' + b.x + ',' + b.y; continue; }
      /* turn: go out sideways, round the corner, come back on the next row */
      const out = phone() ? (b.x > tl.clientWidth / 2 || a.x > tl.clientWidth / 2 ? Math.max(a.x, b.x) + 18 : Math.min(a.x, b.x) - 18) : a.x;
      const dir = out > a.x ? 1 : -1;
      d += ' L' + (out - dir * R) + ',' + a.y + ' Q' + out + ',' + a.y + ' ' + out + ',' + (a.y + R);
      d += ' L' + out + ',' + (b.y - R) + ' Q' + out + ',' + b.y + ' ' + (out - dir * R) + ',' + b.y + ' L' + b.x + ',' + b.y;
    }
    base.setAttribute('d', d); run.setAttribute('d', d);
    tlLen = run.getTotalLength(); run.style.strokeDasharray = tlLen + ' ' + tlLen;
    /* where along the path each dot sits */
    let acc = 0, prev = null; const N = 400, marks = [];
    for (let k = 0; k <= N; k++){ const p = run.getPointAtLength(tlLen * k / N); marks.push(p); }
    tlPts.forEach(pt => { let best = 0, bd = 1e9; marks.forEach((m, k) => { const dd = Math.hypot(m.x - pt.x, m.y - pt.y); if (dd < bd){ bd = dd; best = k; } }); pt.at = best / N; });
    updateTl();
  }
  function updateTl(){
    if (!tl || !tlLen) return;
    const r = tl.getBoundingClientRect();
    const p = reduce ? 1 : clamp01((innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.3));
    tl.querySelector('.sc-tl-run').style.strokeDashoffset = String(tlLen * (1 - p));
    tlPts.forEach(pt => pt.el.classList.toggle('on', p >= pt.at - 0.005));
  }

  /* ---------- before and after: live prototypes, playing only while seen ---------- */
  const phoneFigs = $$('.sc-phone');
  const send = (fr, msg) => { try { fr.contentWindow && fr.contentWindow.postMessage({ sc: msg }, '*'); } catch(e){} };
  const inlineFrames = phoneFigs.map(f => f.querySelector('iframe'));
  let povOpen = false;
  /* the prototypes start loading the moment the case study opens, behind a still of their first screen */
  function loadFrame(fr){ if (!fr || fr.src || !fr.dataset.src) return; fr.addEventListener('load', () => { setTimeout(() => { fr.parentElement.classList.add('ready'); if (fr.__inView && !povOpen) send(fr, 'play'); }, 250); }); fr.src = fr.dataset.src; }
  const loadIO = { observe(fr){ if (live()) loadFrame(fr); }, unobserve(){} };
  new MutationObserver(() => { if (live()) inlineFrames.forEach(loadFrame); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  /* first screen and culture images decode early so nothing pops in late */
  const warm = () => $$('.sc-tile img, .sc-heroimg img, #scMoods img').forEach(im => { if (im.decode) im.decode().catch(() => {}); });
  if (live()) warm(); new MutationObserver(() => { if (live()) warm(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  const playIO = new IntersectionObserver(es => es.forEach(e => { const fr = e.target; fr.__inView = e.isIntersecting && e.intersectionRatio > 0.45; send(fr, fr.__inView && !povOpen && live() ? 'play' : 'pause'); }), { threshold: [0, 0.45, 0.8] });
  inlineFrames.forEach(fr => { if (fr){ loadIO.observe(fr); playIO.observe(fr); } });

  /* the overlay: both phones side by side on a wide screen, the one you tapped on a phone */
  function openPov(which){
    if (!pov) return;
    const single = phone() || matchMedia('(hover:none) and (max-width:1023px)').matches;
    pov.classList.toggle('single', single);
    pov.querySelectorAll('.sc-pov-ph').forEach(ph => {
      const show = !single || ph.dataset.proto === which; ph.classList.toggle('show', show);
      const fr = ph.querySelector('iframe'); if (show && !fr.src) fr.src = 'sc/proto_' + ph.dataset.proto + '.html';
      else if (show) send(fr, 'play');
    });
    povOpen = true; inlineFrames.forEach(fr => fr && send(fr, 'pause'));
    pov.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => pov.classList.add('open')));
    pov.querySelector('.sc-pov-x').focus({ preventScroll: true });
  }
  function closePov(){
    if (!pov || pov.hidden) return;
    pov.classList.remove('open'); document.documentElement.style.overflow = '';
    pov.querySelectorAll('iframe').forEach(fr => send(fr, 'pause'));
    setTimeout(() => { pov.hidden = true; }, 450);
    povOpen = false; inlineFrames.forEach(fr => fr && send(fr, fr.__inView ? 'play' : 'pause'));
  }
  phoneFigs.forEach(f => f.querySelector('.sc-phone-hit').addEventListener('click', () => openPov(f.dataset.proto)));
  if (pov){
    pov.addEventListener('click', e => { if (!e.target.closest('.sc-pov-frame')) closePov(); });
    pov.querySelector('.sc-pov-x').addEventListener('click', e => { e.stopPropagation(); closePov(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pov.hidden) closePov(); });
  }

  /* ---------- Decision 02: the iPad fills what is left of the screen ---------- */
  const night = $('#scNight'), ipad = $('#scIpad'), video = $('#scVideo');
  function sizeIpad(){
    if (!ipad || phone()){ if (ipad) ipad.style.removeProperty('--ipw'); return; }
    const wrap = ipad.parentElement, cs = getComputedStyle(wrap);
    const w = wrap.clientWidth, h = wrap.clientHeight - parseFloat(cs.paddingTop);
    const ipw = Math.max(320, Math.min(w, h * 1316 / 920, 1400));
    ipad.style.setProperty('--ipw', ipw + 'px');
  }
  let videoReady = false;
  /* the booking film starts downloading as soon as the case study opens, so it is ready before you reach it */
  const primeVideo = () => { if (!video || videoReady || !video.dataset.src) return; video.preload = 'auto'; video.src = video.dataset.src; videoReady = true; try { video.load(); } catch(e){} };
  if (live()) setTimeout(primeVideo, 1200);
  new MutationObserver(() => { if (live()) setTimeout(primeVideo, 1200); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  if (video) new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio > 0.4 && live()){
      if (!videoReady && video.dataset.src){ video.src = video.dataset.src; videoReady = true; }
      const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
    } else if (videoReady) video.pause();
  }), { threshold: [0, 0.4, 0.75] }).observe(video);

  /* while the film owns the screen, the header and footer bar step aside */
  let immersive = false, lastY = scrollY;
  function updateImmersive(){
    if (!night) return;
    const r = night.getBoundingClientRect();
    const cover = (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight;
    const on = live() && (phone() ? (r.top <= innerHeight * 0.3 && r.bottom >= innerHeight * 0.6) : cover > 0.88);
    if (on !== immersive){ immersive = on; document.body.classList.toggle('sc-immersive', on); if (!on) document.body.classList.remove('sc-peek'); }
    if (on && phone()){ const y = scrollY; if (y < lastY - 6) document.body.classList.add('sc-peek'); else if (y > lastY + 6) document.body.classList.remove('sc-peek'); }
    lastY = scrollY;
  }
  addEventListener('mousemove', e => { if (!immersive || phone()) return; const near = e.clientY < 110 && e.clientX > innerWidth - Math.max(360, innerWidth * 0.3); document.body.classList.toggle('sc-peek', near || (e.clientY < 90 && document.body.classList.contains('sc-peek'))); }, { passive: true });

  let ticking = false;
  const onScroll = () => { ticking = false; if (!live()){ if (immersive){ immersive = false; document.body.classList.remove('sc-immersive','sc-peek'); } return; } updateTl(); updateImmersive(); };
  addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  let rt = 0; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (!live()) return; sizeIpad(); buildTl(); onScroll(); }, 120); };
  addEventListener('resize', onResize, { passive: true });
  new MutationObserver(() => { if (live()) requestAnimationFrame(() => { sizeIpad(); buildTl(); onScroll(); }); else onScroll(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (live()){ sizeIpad(); buildTl(); } });
  if (live()){ sizeIpad(); buildTl(); }
  onScroll();
})();
