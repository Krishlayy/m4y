/* Mother Earth Dairy Farms – product packaging, drawn as inline SVG so web fonts apply.
   Usage: <div data-pack="ghee"></div> then MEPacks.mount(). Requires Lora + Tiro Devanagari Hindi on the page. */
(function(){
const BASE = (document.currentScript && document.currentScript.src || '').replace(/packs\.js.*$/,'');
const E = BASE + 'emblem-sm.webp';
const SERIF = "Lora, Georgia, serif";
const DEV = "'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
const SANS = "Poppins, 'Segoe UI', sans-serif";

const P = {};

/* ---------- MILK: pillow pouch ---------- */
P.milk = `
<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A2 Gir cow milk pouch">
<defs>
 <linearGradient id="ID-mb" x1="0" x2="1"><stop offset="0" stop-color="#cfd6d0"/><stop offset=".18" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbfdfb"/><stop offset=".9" stop-color="#dfe6e0"/><stop offset="1" stop-color="#b9c3bb"/></linearGradient>
 <linearGradient id="ID-mg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f6b3a"/><stop offset="1" stop-color="#173d22"/></linearGradient>
 <linearGradient id="ID-gold" x1="0" x2="1"><stop offset="0" stop-color="#b8892a"/><stop offset=".5" stop-color="#f3d27a"/><stop offset="1" stop-color="#b8892a"/></linearGradient>
 <radialGradient id="ID-mh" cx=".35" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <clipPath id="ID-mc"><path d="M74 74 C58 200 54 410 72 540 L328 540 C346 410 342 200 326 74 Z"/></clipPath>
</defs>
<ellipse cx="200" cy="582" rx="150" ry="12" fill="#000" opacity=".18"/>
<path d="M66 40 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 V76 H66 Z" fill="#e9eee9" stroke="#c9d1ca"/>
<g clip-path="url(#ID-mc)">
 <rect x="40" y="60" width="320" height="500" fill="url(#ID-mb)"/>
 <path d="M40 60 H360 V128 C300 150 250 118 200 132 C150 146 100 120 40 140 Z" fill="url(#ID-mg)"/>
 <text x="200" y="104" text-anchor="middle" font-family="${SANS}" font-size="15" letter-spacing="3" fill="#f3d27a" font-weight="600">FARM FRESH · DAILY</text>
 <circle cx="200" cy="205" r="62" fill="#fff"/><circle cx="200" cy="205" r="62" fill="none" stroke="url(#ID-gold)" stroke-width="3"/>
 <image href="${E}" x="152" y="153" width="96" height="103"/>
 <text x="200" y="306" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="33" fill="#173d22">Mother Earth</text>
 <text x="200" y="332" text-anchor="middle" font-family="${SERIF}" font-weight="600" font-size="17" fill="#4f7d2d">— Dairy Farms —</text>
 <text x="200" y="392" text-anchor="middle" font-family="${DEV}" font-size="46" fill="#173d22">दूध</text>
 <text x="200" y="424" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="19" fill="#2f6b3a">A2 Gir Cow Milk</text>
 <path d="M40 470 C110 440 160 480 220 458 C280 436 320 458 360 446 V560 H40 Z" fill="url(#ID-mg)"/>
 <path d="M40 488 C120 466 170 498 230 478 C290 460 330 476 360 470" fill="none" stroke="url(#ID-gold)" stroke-width="2"/>
 <rect x="150" y="496" width="100" height="30" rx="15" fill="url(#ID-gold)"/>
 <text x="200" y="517" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="16" fill="#173d22">500 ml</text>
 <ellipse cx="140" cy="230" rx="70" ry="200" fill="url(#ID-mh)" opacity=".45"/>
</g>
<path d="M74 74 C58 200 54 410 72 540 L328 540 C346 410 342 200 326 74 Z" fill="none" stroke="#000" stroke-opacity=".08"/>
<path d="M64 538 H336 V566 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 Z" fill="#1d4a28"/>
</svg>`;

/* ---------- GHEE: their real jar – clear glass, gold lid, logo printed on glass ---------- */
P.ghee = `
<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A2 Gir cow ghee glass jar">
<defs>
 <linearGradient id="ID-g" x1="0" x2="1"><stop offset="0" stop-color="#e0a40c"/><stop offset=".22" stop-color="#ffd84d"/><stop offset=".55" stop-color="#ffe680"/><stop offset=".85" stop-color="#f2bd1d"/><stop offset="1" stop-color="#c98d08"/></linearGradient>
 <linearGradient id="ID-gv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3b0" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#b57a00" stop-opacity="0"/><stop offset="1" stop-color="#a86f00" stop-opacity=".35"/></linearGradient>
 <linearGradient id="ID-lid" x1="0" x2="1"><stop offset="0" stop-color="#6e5316"/><stop offset=".15" stop-color="#c9a24a"/><stop offset=".35" stop-color="#f6e3a1"/><stop offset=".55" stop-color="#c79c3c"/><stop offset=".8" stop-color="#e9cd7f"/><stop offset="1" stop-color="#6e5316"/></linearGradient>
 <linearGradient id="ID-gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <filter id="ID-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .75  0 0 0 0 .55  0 0 0 0 .05  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <clipPath id="ID-jc"><path d="M84 150 C84 126 104 118 128 118 H272 C296 118 316 126 316 150 V528 C316 552 298 566 270 566 H130 C102 566 84 552 84 528 Z"/></clipPath>
</defs>
<ellipse cx="200" cy="580" rx="150" ry="13" fill="#000" opacity=".22"/>
<g clip-path="url(#ID-jc)">
 <rect x="70" y="100" width="260" height="480" fill="url(#ID-g)"/>
 <rect x="70" y="100" width="260" height="480" fill="url(#ID-g)" filter="url(#ID-grain)"/>
 <rect x="70" y="100" width="260" height="480" fill="url(#ID-gv)"/>
 <rect x="84" y="118" width="232" height="24" fill="#fff6c8" opacity=".5"/>
 <path d="M84 500 C140 486 170 506 230 494 C270 486 300 498 316 492 V566 H84 Z" fill="#e8b520" opacity=".35" filter="url(#ID-grain)"/>
 <rect x="104" y="150" width="20" height="400" fill="url(#ID-gl)" opacity=".7"/>
 <rect x="286" y="160" width="10" height="380" fill="url(#ID-gl)" opacity=".5"/>
</g>
<path d="M84 150 C84 126 104 118 128 118 H272 C296 118 316 126 316 150 V528 C316 552 298 566 270 566 H130 C102 566 84 552 84 528 Z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
<!-- printed logo -->
<image href="${E}" x="149" y="236" width="102" height="110"/>
<text x="200" y="384" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="30" fill="#1b2a17">Mother Earth</text>
<path d="M108 404 H142 M258 404 H292" stroke="#2c4a1d" stroke-width="1.5"/>
<text x="200" y="410" text-anchor="middle" font-family="${SERIF}" font-weight="600" font-size="17" fill="#2c4a1d">Dairy Farms</text>
<text x="200" y="430" text-anchor="middle" font-size="11" fill="#4f7d2d">❦</text>
<!-- lid -->
<rect x="96" y="58" width="208" height="70" rx="10" fill="url(#ID-lid)"/>
<g stroke="#5e4510" stroke-opacity=".25" stroke-width="1.4">${Array.from({length:40},(_,i)=>`<line x1="${101+i*5}" y1="66" x2="${101+i*5}" y2="120"/>`).join('')}</g>
<rect x="96" y="58" width="208" height="12" rx="6" fill="#fff2c4" opacity=".55"/>
<rect x="96" y="118" width="208" height="10" rx="4" fill="#4a3708" opacity=".35"/>
</svg>`;

/* ---------- CURD: clay matka with paper cover & mauli thread ---------- */
P.curd = `
<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fresh curd in a clay matka">
<defs>
 <linearGradient id="ID-t" x1="0" x2="1"><stop offset="0" stop-color="#7a3518"/><stop offset=".25" stop-color="#b85d2f"/><stop offset=".5" stop-color="#d27a45"/><stop offset=".8" stop-color="#a24f25"/><stop offset="1" stop-color="#6a2c12"/></linearGradient>
 <linearGradient id="ID-p" x1="0" x2="1"><stop offset="0" stop-color="#e8e2d2"/><stop offset=".45" stop-color="#fffdf6"/><stop offset="1" stop-color="#d8d0bc"/></linearGradient>
 <radialGradient id="ID-th" cx=".38" cy=".3" r=".55"><stop offset="0" stop-color="#ffd2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffd2a8" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="200" cy="560" rx="150" ry="14" fill="#000" opacity=".22"/>
<path d="M92 218 C52 300 50 420 108 500 C140 548 260 548 292 500 C350 420 348 300 308 218 Z" fill="url(#ID-t)"/>
<path d="M92 218 C52 300 50 420 108 500 C140 548 260 548 292 500 C350 420 348 300 308 218 Z" fill="url(#ID-th)"/>
<g fill="#f6e7cf" opacity=".85">${Array.from({length:13},(_,i)=>`<circle cx="${92+i*18}" cy="${470+Math.sin(i/12*Math.PI)*30}" r="3.2"/>`).join('')}</g>
<path d="M78 470 C140 505 260 505 322 470" stroke="#f6e7cf" stroke-width="2" fill="none" opacity=".7"/>
<!-- rim -->
<ellipse cx="200" cy="214" rx="118" ry="24" fill="#8e3f1b"/>
<!-- paper cover -->
<path d="M70 214 C70 150 330 150 330 214 L338 262 C300 250 280 270 250 258 C220 248 200 270 170 258 C140 246 110 268 62 258 Z" fill="url(#ID-p)"/>
<path d="M120 172 L108 256 M170 160 L166 260 M232 160 L236 258 M285 172 L296 254" stroke="#c9bfa6" stroke-width="1.2" opacity=".7"/>
<!-- mauli thread -->
<path d="M74 232 C140 248 260 248 326 232" stroke="#c8202a" stroke-width="6" fill="none"/>
<path d="M74 238 C140 254 260 254 326 238" stroke="#f2b51b" stroke-width="3" fill="none"/>
<path d="M300 244 C316 270 306 290 296 300 M306 244 C326 262 326 286 318 296" stroke="#c8202a" stroke-width="4" fill="none" stroke-linecap="round"/>
<!-- sticker label -->
<circle cx="200" cy="370" r="84" fill="#fbf6e9"/>
<circle cx="200" cy="370" r="76" fill="none" stroke="#2f6b3a" stroke-width="2" stroke-dasharray="2 5"/>
<image href="${E}" x="174" y="294" width="52" height="56"/>
<text x="200" y="384" text-anchor="middle" font-family="${DEV}" font-size="34" fill="#173d22">दही</text>
<text x="200" y="408" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="17" fill="#173d22">Mother Earth</text>
<text x="200" y="426" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="10" letter-spacing="1" fill="#4f7d2d">SET CURD · 400 g</text>
</svg>`;

/* ---------- MATHA / CHAAS: stand-up pouch with window ---------- */
P.chaas = `
<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Matha buttermilk pouch">
<defs>
 <linearGradient id="ID-s" x1="0" x2="1"><stop offset="0" stop-color="#b9d6b4"/><stop offset=".2" stop-color="#e3f1df"/><stop offset=".6" stop-color="#eef7ea"/><stop offset=".9" stop-color="#c9e0c3"/><stop offset="1" stop-color="#a4c49e"/></linearGradient>
 <linearGradient id="ID-w" x1="0" x2="1"><stop offset="0" stop-color="#e9ece2"/><stop offset=".5" stop-color="#fbfcf7"/><stop offset="1" stop-color="#dfe3d6"/></linearGradient>
 <linearGradient id="ID-gold2" x1="0" x2="1"><stop offset="0" stop-color="#b8892a"/><stop offset=".5" stop-color="#f3d27a"/><stop offset="1" stop-color="#b8892a"/></linearGradient>
 <clipPath id="ID-cc"><path d="M92 92 H308 L318 500 C318 540 300 560 262 560 H138 C100 560 82 540 82 500 Z"/></clipPath>
</defs>
<ellipse cx="200" cy="574" rx="140" ry="12" fill="#000" opacity=".2"/>
<g clip-path="url(#ID-cc)">
 <rect x="60" y="80" width="280" height="500" fill="url(#ID-s)"/>
 <g fill="#2f6b3a" opacity=".16">${[[110,170,-30],[290,200,40],[100,440,20],[300,470,-40],[270,140,10]].map(([x,y,r])=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 -26 C18 -14 18 14 0 26 C-18 14 -18 -14 0 -26 Z"/>`).join('')}</g>
 <rect x="60" y="92" width="280" height="40" fill="#1d4a28"/>
 <text x="200" y="118" text-anchor="middle" font-family="${SANS}" font-weight="600" font-size="13" letter-spacing="3" fill="#f3d27a">CHILL &amp; SHAKE</text>
 <image href="${E}" x="170" y="146" width="60" height="65"/>
 <text x="200" y="234" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="22" fill="#173d22">Mother Earth</text>
 <text x="200" y="298" text-anchor="middle" font-family="${DEV}" font-size="58" fill="#173d22">मट्ठा</text>
 <text x="200" y="330" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="24" fill="#2f6b3a">Matha · Chaas</text>
 <text x="200" y="352" text-anchor="middle" font-family="${SANS}" font-size="13" fill="#2f6b3a">Fresh buttermilk</text>
 <rect x="140" y="376" width="120" height="118" rx="58" fill="url(#ID-w)" stroke="#fff" stroke-width="3"/>
 <rect x="150" y="386" width="12" height="96" rx="6" fill="#fff" opacity=".8"/>
 <rect x="150" y="514" width="100" height="28" rx="14" fill="url(#ID-gold2)"/>
 <text x="200" y="533" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="15" fill="#173d22">500 ml</text>
</g>
<path d="M92 92 H308 L318 500 C318 540 300 560 262 560 H138 C100 560 82 540 82 500 Z" fill="none" stroke="#000" stroke-opacity=".1"/>
<path d="M90 62 H310 V94 H90 Z" fill="#d6e8d1" stroke="#a9c3a3"/>
<circle cx="200" cy="76" r="7" fill="#fff" stroke="#a9c3a3"/>
<path d="M90 70 l10 6 l-10 6" fill="#fff"/>
</svg>`;

let n = 0;
function svg(name){ const id = 'p' + (n++); return P[name].replace(/ID-/g, id + '-'); }
function mount(root){ (root||document).querySelectorAll('[data-pack]:not([data-ready])').forEach(el=>{ el.innerHTML = svg(el.dataset.pack); el.dataset.ready='1'; }); }

const PRODUCTS = [
 {key:'milk',  en:'A2 Gir Cow Milk', hi:'दूध',  short:'Milk', line:'Fresh A2 milk from our own Gir cows, brought to your door.', sizes:'500 ml · 1 litre pouch', price:'Call for today’s price'},
 {key:'ghee',  en:'A2 Gir Cow Ghee', hi:'घी',   short:'Ghee', line:'Golden, grainy ghee made from the milk of our own Gir cows.', sizes:'1 litre glass jar', price:'₹1650 per litre'},
 {key:'curd',  en:'Set Curd',        hi:'दही',  short:'Curd', line:'Thick, gently tangy dahi, set from our own milk.', sizes:'400 g · 1 kg matka', price:'Call for today’s price'},
 {key:'chaas', en:'Matha · Chaas',   hi:'मट्ठा', short:'Matha', line:'Light, cooling buttermilk – the drink every Indian lunch waits for.', sizes:'500 ml pouch', price:'Call for today’s price'}
];
const FARM = {phone:'8082670299', tel:'+918082670299', wa:'918082670299', place:'Dalheri, Rajouri', region:'Jammu & Kashmir',
  map:'https://maps.app.goo.gl/J79HKLLvLjfLEe1FA', insta:'https://www.instagram.com/motherearthfarms/', yt:'https://youtube.com/@frankmartin5350'};

/* Contact form → opens WhatsApp with the enquiry prefilled (no server needed). */
function bindForm(form, onDone){
  if(!form) return;
  let err = form.querySelector('.ferr');
  if(!err){
    err = document.createElement('p');
    err.className = 'ferr';
    err.setAttribute('role', 'alert');
    err.setAttribute('aria-live', 'polite');
    const btn = form.querySelector('[type=submit]');
    if(btn) form.insertBefore(err, btn); else form.appendChild(err);
  }
  const clearErr = () => {
    err.textContent = '';
    err.classList.remove('show');
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  };
  form.addEventListener('input', clearErr);
  form.addEventListener('reset', clearErr);
  form.addEventListener('submit', e=>{
    e.preventDefault();
    clearErr();
    const d = Object.fromEntries(new FormData(form));
    const name = (d.name || '').trim();
    const phone = (d.phone || '').trim();
    const digits = phone.replace(/\D/g, '');
    const fail = (field, msg) => {
      const el = form.querySelector(`[name=${field}]`);
      err.textContent = msg;
      err.classList.add('show');
      if(el){ el.setAttribute('aria-invalid', 'true'); el.focus(); }
    };
    if(!name){ fail('name', 'Please enter your name.'); return; }
    if(!phone){ fail('phone', 'Please enter your mobile number.'); return; }
    if(digits.length < 10 || digits.length > 13){ fail('phone', 'Please enter a valid 10-digit mobile number.'); return; }
    const msg = `Namaste! I'd like to enquire.\nName: ${name}\nPhone: ${phone}\nArea: ${d.area||'-'}\nInterested in: ${[...form.querySelectorAll('[name=p]:checked')].map(x=>x.value).join(', ')||'-'}\nMessage: ${(d.msg||'').trim()||'-'}`;
    const url = 'https://wa.me/' + FARM.wa + '?text=' + encodeURIComponent(msg);
    if(onDone) onDone(url, { ...d, name, phone });
  });
}

window.MEPacks = {svg, mount, PRODUCTS, FARM, bindForm};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>mount()); else mount();
})();
