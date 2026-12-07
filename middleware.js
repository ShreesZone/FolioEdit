/* The Folio Edit: a friendly password gate.
   Nothing from the portfolio is sent until the right password is entered.
   The password lives in the FOLIO_PASSWORD environment variable on Vercel,
   never in this file. Change it there and every old unlock stops working. */

export const config = {
  matcher: '/((?!og-v2\\.jpg|Sreelakshmi_Raghunath_Resume\\.pdf|favicon\\.ico|robots\\.txt|lock/).*)',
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
<meta property="og:image" content="https://thefolioedit.com/og-v2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://thefolioedit.com/og-v2.jpg">
<link rel="preload" href="/lock/editorial-200.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:'Editorial';font-weight:200;src:url(/lock/editorial-200.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:300;src:url(/lock/mabry-300.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:400;src:url(/lock/mabry-400.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Mabry';font-weight:500;src:url(/lock/mabry-500.woff2) format('woff2');font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100%}
body{min-height:100vh;min-height:100svh;background:#FFFCF2;color:#1E2226;font-family:'Mabry',system-ui,sans-serif;
  display:flex;align-items:center;justify-content:center;padding:40px 24px;position:relative;overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;pointer-events:none;
  background:radial-gradient(37.5% 45% at 82% 10%,rgba(252,223,166,.75),rgba(252,223,166,0)),
             radial-gradient(37.5% 45% at 12% 95%,rgba(223,216,255,.9),rgba(223,216,255,0))}
main{position:relative;width:100%;max-width:857px;display:flex;flex-direction:column;
  opacity:0;transform:translateY(14px);animation:in .9s cubic-bezier(.2,.7,.2,1) .1s forwards}
@keyframes in{to{opacity:1;transform:none}}
.top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mark{font-size:20px;color:#5A00CD;letter-spacing:.4px}
.dots{display:grid;grid-template-columns:repeat(2,11.22px);gap:3.45px}
.dots i{display:block;width:11.22px;height:11.22px;background:#5A00CD}
h1{font-family:'Editorial',Georgia,serif;font-weight:200;text-transform:uppercase;color:#222227;
  font-size:clamp(46px,7.4vw,80px);line-height:.833;letter-spacing:-.5px;margin-top:30px;display:flex;flex-direction:column;gap:.25em}
h1 span{white-space:nowrap}
.sub{font-size:20px;font-weight:300;line-height:27px;color:#3B4046;margin-top:34px}
form{margin-top:40px;display:flex;gap:10px}
label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
input{flex:1;min-width:0;height:52px;border:1px solid #D2CBC6;border-radius:6px;background:rgba(255,255,255,.75);
  padding:0 18px;font:400 18px 'Mabry',system-ui,sans-serif;color:#1E2226;transition:border-color .3s,box-shadow .3s}
input::placeholder{color:#A9AFB6}
input:focus{outline:none;border-color:#5A00CD;box-shadow:0 0 0 4px rgba(90,0,205,.12)}
button{height:52px;padding:0 26px;border:0;border-radius:6px;background:#5A00CD;color:#FFFCF2;font:500 18px 'Mabry',system-ui,sans-serif;
  cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:10px;transition:background .3s,transform .3s}
button:hover{background:#4A00A8}
button:active{transform:scale(.97)}
button svg{width:18px;height:18px;transition:transform .35s}
button:hover svg{transform:translateX(3px)}
.field{position:relative;flex:1;min-width:0;display:flex}
.field input{padding-right:56px}
.eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:40px;height:40px;padding:0;border:0;border-radius:6px;background:transparent;
  color:#7C3BFF;cursor:pointer;display:grid;place-items:center;transition:background .3s}
.eye:hover{background:rgba(90,0,205,.08)}
.eye:active{transform:translateY(-50%) scale(.94)}
.eye svg{position:absolute;width:34px;height:34px;transition:opacity .3s,transform .4s}
.eye svg path{stroke:currentColor;stroke-width:2.64;stroke-linecap:round;stroke-linejoin:round;fill:none}
.eye .open{opacity:0;transform:scale(.72)}
.eye[aria-pressed="true"] .shut{opacity:0;transform:scale(.72)}
.eye[aria-pressed="true"] .open{opacity:1;transform:none}
.eye:focus-visible{outline:2px solid #5A00CD;outline-offset:2px}
.note{margin-top:16px;font-size:18px;color:#B05952;animation:nudge .45s}
@keyframes nudge{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
.help{margin-top:46px;font-size:16px;font-weight:300;line-height:24px;color:#777F88;text-align:center}
.help a{color:#5A00CD;text-underline-offset:3px}
@media (max-width:640px){
  .mark{font-size:16px}
  .dots{display:none}
  h1{margin-top:26px;line-height:.788;gap:12px}
  .sub{font-size:16px;font-weight:400;line-height:25.5px;color:#3A3F44;margin-top:30px}
  form{flex-direction:column;margin-top:48px}
  input{flex:none;width:100%;border-color:rgba(30,34,38,.22);font-size:17px}
  .field{flex:none;width:100%}
  input::placeholder{color:#8A8F94}
  button{font-size:17px}
  .note{margin-top:10px;font-size:16px;color:#AD6E5E;text-align:center}
  .help{margin-top:42px;font-size:14px;font-weight:400;color:#5B6168;text-align:left}
}
@media (prefers-reduced-motion:reduce){main{animation:none;opacity:1;transform:none}.note{animation:none}}
</style>
</head>
<body>
<main>
  <div class="top"><div class="mark">(&lt;h1&gt;)</div><div class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
  <h1><span>The Folio Edit</span><span>By Shree</span></h1>
  <p class="sub">Product Designer with 5+ years of experience. My work is behind this little door, so pop in the password from my note and come on in.</p>
  <form method="post" action="/unlock">
    <label for="pw">Password</label>
    <div class="field"><input id="pw" name="password" type="password" placeholder="Password" autocomplete="current-password" required autofocus><button type="button" class="eye" id="eye" aria-label="Show password" aria-pressed="false"><svg class="shut" viewBox="0 0 52.753 52.753" fill="none"><path d="M31.2754 36.9273L30.0059 31.2124"/><path d="M8.41568 19.3428C9.73161 22.9489 12.1244 26.0633 15.2699 28.2638C18.4153 30.4643 22.1613 31.6446 26 31.6446C29.8388 31.6446 33.5847 30.4643 36.7301 28.2638C39.8756 26.0633 42.2684 22.9489 43.5843 19.3428"/><path d="M40.0673 31.6517L37.0323 28.0469"/><path d="M11.9326 31.6517L14.9676 28.0469"/><path d="M20.7247 36.9273L21.9943 31.2124"/></svg><svg class="open" viewBox="0 0 52.753 52.753" fill="none"><g transform="translate(-128,0)"><path d="M136.424 25.7649C136.277 26.1597 136.277 26.5939 136.424 26.9887C137.851 30.4496 140.274 33.4087 143.385 35.4909C146.496 37.5732 150.155 38.6847 153.899 38.6847C157.642 38.6847 161.302 37.5732 164.413 35.4909C167.524 33.4087 169.947 30.4496 171.374 26.9887C171.521 26.5939 171.521 26.1597 171.374 25.7649C169.947 22.304 167.524 19.3449 164.413 17.2627C161.302 15.1804 157.642 14.0688 153.899 14.0688C150.155 14.0688 146.496 15.1804 143.385 17.2627C140.274 19.3449 137.851 22.304 136.424 25.7649Z"/><path d="M153.899 31.6517C156.812 31.6517 159.174 29.2898 159.174 26.3764C159.174 23.4629 156.812 21.1011 153.899 21.1011C150.985 21.1011 148.624 23.4629 148.624 26.3764C148.624 29.2898 150.985 31.6517 153.899 31.6517Z"/></g></svg></button></div>
    <button type="submit">Enter <svg viewBox="0 0 18 18" fill="none" stroke="#FFFCF2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 9H14.25M9.75 13.5L14.25 9L9.75 4.5"/></svg></button>
  </form>
  <!--NOTE-->
  <p class="help">Don\u2019t have it? Say hello at <a href="mailto:shreedotme@gmail.com">shreedotme@gmail.com</a> or on <a href="https://wa.me/971527161547">WhatsApp</a> and I\u2019ll send it right over.</p>
</main>
<script>
(function(){var b=document.getElementById('eye'),i=document.getElementById('pw');
b.addEventListener('click',function(){var show=i.type==='password';i.type=show?'text':'password';
b.setAttribute('aria-pressed',show);b.setAttribute('aria-label',show?'Hide password':'Show password');i.focus();});})();
</script>
</body>
</html>`;
