/* The Folio Edit: a friendly password gate.
   Nothing from the portfolio is sent until the right password is entered.
   The password lives in the FOLIO_PASSWORD environment variable on Vercel,
   never in this file. Change it there and every old unlock stops working. */

export const config = {
  matcher: '/((?!og\\.jpg|Sreelakshmi_Raghunath_Resume\\.pdf|favicon\\.ico|robots\\.txt|lock/).*)',
};

const COOKIE = 'folio_key';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

async function keyFor(password) {
  const data = new TextEncoder().encode('thefolioedit:' + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(req, name) {
  const all = req.headers.get('cookie') || '';
  const hit = all.split(/;\s*/).find(c => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

function lockPage(wrong) {
  return new Response(LOCK_HTML.replace('<!--NOTE-->', wrong
    ? '<p class="note" role="alert">That one didn’t open the door. Try again?</p>'
    : ''), {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
}

export default async function middleware(req) {
  const password = process.env.FOLIO_PASSWORD;
  if (!password) return; // no password set: the site stays open

  const url = new URL(req.url);
  const key = await keyFor(password);

  if (url.pathname === '/unlock' && req.method === 'POST') {
    const form = await req.formData();
    const tried = String(form.get('password') || '').trim();
    if (tried === password) {
      return new Response(null, {
        status: 303,
        headers: {
          location: '/',
          'set-cookie': `${COOKIE}=${key}; Path=/; Max-Age=${THIRTY_DAYS}; HttpOnly; Secure; SameSite=Lax`,
          'cache-control': 'no-store',
        },
      });
    }
    await new Promise(r => setTimeout(r, 600)); // a small pause makes guessing slow
    return lockPage(true);
  }

  if (readCookie(req, COOKIE) === key) return; // unlocked: carry on to the site

  return lockPage(false);
}

const LOCK_HTML = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Folio Edit By Shree</title>
<meta name="description" content="Product Designer with 5+ years of experience">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Folio Edit">
<meta property="og:title" content="The Folio Edit By Shree">
<meta property="og:description" content="Product Designer with 5+ years of experience">
<meta property="og:url" content="https://thefolioedit.com/">
<meta property="og:image" content="https://thefolioedit.com/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://thefolioedit.com/og.jpg">
<link rel="preload" href="/lock/domaine-300.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:'Domaine';font-weight:300;src:url(/lock/domaine-300.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:300;src:url(/lock/mabry-300.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:400;src:url(/lock/mabry-400.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:500;src:url(/lock/mabry-500.woff2) format('woff2');font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100%}
body{min-height:100vh;min-height:100svh;background:#FFFCF2;color:#1E2226;font-family:'Mabry',system-ui,sans-serif;
  display:flex;align-items:center;justify-content:center;padding:32px 24px;position:relative;overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;pointer-events:none;
  background:radial-gradient(55% 60% at 92% 6%,rgba(252,223,166,.7),transparent 70%),
             radial-gradient(55% 60% at 6% 100%,rgba(223,216,255,.85),transparent 70%)}
main{position:relative;width:100%;max-width:640px;opacity:0;transform:translateY(14px);animation:in .9s cubic-bezier(.2,.7,.2,1) .1s forwards}
@keyframes in{to{opacity:1;transform:none}}
.mark{font-size:16px;color:#5A00CD;letter-spacing:.4px}
h1{font-family:'Domaine',Georgia,serif;font-weight:300;text-transform:uppercase;font-size:clamp(40px,9.6vw,68px);line-height:.98;letter-spacing:-.5px;margin-top:14px}
h1 span{color:#5A00CD}h1 .l1{color:inherit;white-space:nowrap}
.sub{font-size:18px;font-weight:300;color:#3A3F44;margin-top:18px;line-height:1.5}
form{margin-top:36px;display:flex;gap:10px}
label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
input{flex:1;min-width:0;height:52px;border:1px solid rgba(30,34,38,.22);border-radius:6px;background:rgba(255,255,255,.75);
  padding:0 18px;font:400 17px 'Mabry',system-ui,sans-serif;color:#1E2226;transition:border-color .3s,box-shadow .3s}
input:focus{outline:none;border-color:#5A00CD;box-shadow:0 0 0 4px rgba(90,0,205,.12)}
button{height:52px;padding:0 26px;border:0;border-radius:6px;background:#5A00CD;color:#FFFCF2;font:500 17px 'Mabry',system-ui,sans-serif;
  cursor:pointer;display:inline-flex;align-items:center;gap:10px;transition:background .3s,transform .3s}
button:hover{background:#4A00A8}
button:active{transform:scale(.97)}
button svg{width:18px;height:18px;transition:transform .35s}
button:hover svg{transform:translateX(3px)}
.note{margin-top:14px;font-size:15px;color:#A3123A;animation:nudge .45s}
@keyframes nudge{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
.help{margin-top:30px;font-size:15px;font-weight:300;color:#5B6168;line-height:1.6}
.help a{color:#5A00CD;text-underline-offset:3px}
@media (max-width:480px){form{flex-direction:column}input{flex:none;width:100%}button{justify-content:center}}
@media (prefers-reduced-motion:reduce){main{animation:none;opacity:1;transform:none}.note{animation:none}}
</style>
</head>
<body>
<main>
  <div class="mark">(&lt;h1&gt;)</div>
  <h1><span class="l1">The Folio Edit</span><br><span>By Shree</span></h1>
  <p class="sub">Product Designer with 5+ years of experience. My work is behind this little door, so pop in the password from my note and come on in.</p>
  <form method="post" action="/unlock">
    <label for="pw">Password</label>
    <input id="pw" name="password" type="password" placeholder="Password" autocomplete="current-password" required autofocus>
    <button type="submit">Enter <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
  </form>
  <!--NOTE-->
  <p class="help">Don’t have it? Say hello at <a href="mailto:shreedotme@gmail.com">shreedotme@gmail.com</a> or on <a href="https://wa.me/971527161547">WhatsApp</a> and I’ll send it right over.</p>
</main>
</body>
</html>`;
