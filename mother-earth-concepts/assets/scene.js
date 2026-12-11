/* Illustrated scenery: Pir Panjal hills of Rajouri, Gir cow silhouettes, delivery map. */
(function(){
function rnd(seed){ let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function ridge(base, amp, seed, n, w=1600, h=900){
  const r = rnd(seed), pts = [];
  for (let i = 0; i <= n; i++) pts.push([i * w / n, base - amp * (0.35 + 0.65 * r())]);
  let d = `M0 ${h} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++){ const [x1,y1]=pts[i],[x2,y2]=pts[i+1]; d += ` Q${x1} ${y1} ${(x1+x2)/2} ${(y1+y2)/2}`; }
  const L = pts[pts.length-1]; return d + ` L${L[0]} ${L[1]} L${w} ${h} Z`;
}
function peaks(base, seed, n){ // sharp peaks with snow caps
  const r = rnd(seed); let d = `M0 900 L0 ${base}`, snow = '';
  const step = 1600 / n;
  for (let i = 0; i < n; i++){
    const x = i*step, px = x + step*(.35+.3*r()), py = base - 110 - 160*r(), ex = x+step;
    d += ` L${px} ${py} L${ex} ${base - 30*r()}`;
    const sw = 34 + 20*r();
    snow += `<path d="M${px} ${py} L${px-sw} ${py+sw*1.1} L${px-sw*.45} ${py+sw*.8} L${px-sw*.1} ${py+sw*1.2} L${px+sw*.35} ${py+sw*.85} L${px+sw*.8} ${py+sw*1.05} Z"/>`;
  }
  return { d: d + ' L1600 900 Z', snow };
}
const COW = 'M16 26 C30 22 50 22 66 20 C70 12 80 10 86 18 C90 20 96 20 100 22 L98 13 L103 20 L106 21 L110 15 L108 23 C112 28 114 34 113 40 C112 43 108 44 105 42 L100 36 C98 42 95 48 90 52 L89 76 L84 76 L83 54 L74 55 L73 76 L68 76 L67 56 L44 56 L42 76 L37 76 L36 56 C33 58 31 64 30 76 L25 76 L26 56 C20 52 16 44 16 34 C14 40 12 50 12 60 L10 60 C10 48 12 36 16 26 Z';
const PAL = {
  dawn: {sky:['#f9d8ae','#fcebd5','#eef4e6'], sun:'#ffcf6e', far:'#a9c1b2', snow:'#ffffff', mid:'#7aa07a', near:'#4d7c4f', meadow:'#2f5e36', tree:'#2b5232', cow:'#2a3a25', mist:'#fffaf0'},
  dusk: {sky:['#0e2619','#2c3c1c','#b9802c'], sun:'#f6c85a', far:'#30503a', snow:'#e9d9a8', mid:'#21412c', near:'#163322', meadow:'#0f2618', tree:'#0d2215', cow:'#081a10', mist:'#f3d27a'},
  day:  {sky:['#cfe6f2','#e9f4f4','#f7fbf4'], sun:'#ffe08a', far:'#b5cbbf', snow:'#ffffff', mid:'#86ad84', near:'#5a8a57', meadow:'#3f7a3e', tree:'#2e5a30', cow:'#3b2a1d', mist:'#ffffff'}
};
const S = (inner, id) => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
function trees(seed, y0, color, count, scale=1){
  const r = rnd(seed); let t = '';
  for (let i = 0; i < count; i++){ const x = r()*1600, y = y0 + r()*40, s = (.6 + r()*.7)*scale;
    t += `<path fill="${color}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" d="M0 -60 L16 -18 L9 -18 L22 10 L-22 10 L-9 -18 L-16 -18 Z"/>`; }
  return t;
}
function layers(name='dawn', uid='s'){
  const p = PAL[name]; const pk = peaks(640, 7, 6);
  return {
    sky: S(`<defs><linearGradient id="${uid}sk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".55" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#${uid}sk)"/>`),
    sun: S(`<defs><radialGradient id="${uid}su"><stop offset="0" stop-color="${p.sun}"/><stop offset=".35" stop-color="${p.sun}" stop-opacity=".9"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient></defs><circle cx="800" cy="560" r="300" fill="url(#${uid}su)"/><circle cx="800" cy="560" r="84" fill="${p.sun}"/>`),
    far: S(`<path d="${pk.d}" fill="${p.far}"/><g fill="${p.snow}" opacity=".9">${pk.snow}</g>`),
    mid: S(`<path d="${ridge(745, 110, 3, 9)}" fill="${p.mid}"/>${trees(11, 715, p.tree, 26, .5)}`),
    near: S(`<path d="${ridge(815, 80, 21, 7)}" fill="${p.near}"/>${trees(5, 790, p.tree, 30, .75)}`),
    meadow: S(`<path d="M0 900 L0 856 Q400 826 800 850 T1600 840 L1600 900 Z" fill="${p.meadow}"/>
      <g fill="${p.cow}"><path transform="translate(330 806) scale(.75)" d="${COW}"/><path transform="translate(1190 800) scale(-.7 .7)" d="${COW}"/><path transform="translate(1260 812) scale(.6)" d="${COW}"/></g>`),
    mist: S(`<defs><linearGradient id="${uid}mi" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${p.mist}" stop-opacity="0"/><stop offset=".5" stop-color="${p.mist}" stop-opacity=".55"/><stop offset="1" stop-color="${p.mist}" stop-opacity="0"/></linearGradient></defs><rect x="-500" y="660" width="2600" height="170" fill="url(#${uid}mi)"/>`)
  };
}
function scene(name='dawn', uid='s'){ const L = layers(name, uid); return Object.values(L).join(''); }
function cow(color='#2a3a25'){ return `<svg viewBox="0 0 120 80" aria-hidden="true"><path fill="${color}" d="${COW}"/></svg>`; }
function map(c = {bg:'#eef3e6', land:'#dfe9d3', hill:'#b9cfa9', ink:'#1f4d2b', accent:'#d9a62b', road:'#1f4d2b'}){
  return `<svg viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrative map showing the farm near Rajouri and delivery to Jammu and Rajouri">
  <rect width="600" height="420" fill="${c.bg}"/>
  <path d="M0 300 C120 250 160 140 300 120 S520 60 600 90 V0 H0 Z" fill="${c.land}"/>
  ${[[80,120],[150,90],[230,70],[60,200],[330,60],[420,50],[500,70]].map(([x,y])=>`<path d="M${x-28} ${y+22} L${x} ${y-16} L${x+28} ${y+22} Z" fill="${c.hill}"/><path d="M${x-8} ${y-4} L${x} ${y-16} L${x+8} ${y-4} Z" fill="#fff"/>`).join('')}
  <path d="M600 250 C520 270 470 330 420 420" stroke="#9cc3d8" stroke-width="8" fill="none" opacity=".7"/>
  <circle cx="170" cy="190" r="70" fill="${c.accent}" opacity=".16"/><circle cx="460" cy="300" r="80" fill="${c.accent}" opacity=".16"/>
  <path d="M170 190 C250 200 300 300 460 300" stroke="${c.road}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>
  <g font-family="Poppins, sans-serif" font-weight="600" fill="${c.ink}">
   <circle cx="170" cy="190" r="9" fill="${c.ink}"/><text x="186" y="186" font-size="20">Rajouri</text>
   <circle cx="460" cy="300" r="9" fill="${c.ink}"/><text x="476" y="296" font-size="20">Jammu</text>
   <g transform="translate(120 150)"><path d="M0 0 C-14 -14 -14 -36 0 -40 C14 -36 14 -14 0 0 Z" fill="${c.accent}" stroke="${c.ink}" stroke-width="2"/><circle cy="-26" r="6" fill="#fff"/></g>
   <text x="40" y="96" font-size="15">Our farm · Dalheri</text>
   <text x="24" y="400" font-size="13" font-weight="400" opacity=".7">Free home delivery in Jammu &amp; Rajouri · illustrative, not to scale</text>
  </g></svg>`;
}
window.MEScene = { layers, scene, cow, map, PAL };
function mount(){ document.querySelectorAll('[data-scene]:not([data-ready])').forEach((el,i)=>{ const k = el.dataset.scene;
  el.innerHTML = k === 'map' ? map() : k === 'map-dark' ? map({bg:'#11301f',land:'#183a26',hill:'#2b5a3a',ink:'#f3d27a',accent:'#f3d27a',road:'#f3d27a'}) : scene(k, 'sc'+i); el.dataset.ready = 1; }); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
