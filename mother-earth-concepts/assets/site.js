/* Shared behaviour: smooth scroll, nav, reveals, parallax, tilt, namaste intro, enquiry form. */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasG = !!window.gsap;
if (hasG && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}
let lenis = null;
if (hasG && window.Lenis && !reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const readyFns = [];
const ME = window.ME = { lenis, reduce, introDone: false, ready(fn){ ME.introDone ? fn() : readyFns.push(fn); } };

/* nav */
const nav = document.querySelector('.nav');
const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const burger = document.querySelector('.burger');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  document.documentElement.classList.toggle('lock', open);
  if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (lenis && ME.introDone) open ? lenis.stop() : lenis.start();
};
burger?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
document.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.links a').forEach(a => { if (a.getAttribute('href') === here) a.classList.add('on'); });

/* reveals + parallax + tilt */
if (hasG && !reduce) {
  gsap.utils.toArray('[data-reveal]').forEach(el => gsap.from(el, { y: 46, opacity: 0, duration: 1.1, ease: 'power3.out',
    delay: +(el.dataset.reveal || 0), scrollTrigger: { trigger: el, start: 'top 90%' } }));
  gsap.utils.toArray('[data-speed]').forEach(el => gsap.to(el, { yPercent: -parseFloat(el.dataset.speed) * 100, ease: 'none',
    scrollTrigger: { trigger: el.closest('[data-pscope]') || el, start: 'top bottom', end: 'bottom top', scrub: true } }));
}
if (!reduce && matchMedia('(hover:hover)').matches) document.querySelectorAll('[data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg) scale(1.03)`; });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

/* namaste intro */
const finish = () => { ME.introDone = true; readyFns.splice(0).forEach(f => f()); if (window.ScrollTrigger) { ScrollTrigger.sort(); ScrollTrigger.refresh(); } };
const intro = document.querySelector('.intro');
if (intro) {
  document.documentElement.classList.add('lock'); lenis && lenis.stop();
  let gone = false;
  const done = () => { if (gone) return; gone = true; intro.classList.add('out');
    document.documentElement.classList.remove('lock'); lenis && lenis.start();
    setTimeout(finish, 350); setTimeout(() => intro.remove(), 1400); };
  setTimeout(done, reduce ? 400 : +(intro.dataset.ms || 3600));
  intro.addEventListener('click', done);
  addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') done(); }, { once: true });
} else finish();

/* enquiry form */
document.querySelectorAll('form.enq').forEach(f => MEPacks.bindForm(f, (url, d) => {
  const s = f.parentElement.querySelector('.sent');
  s.querySelector('.who').textContent = d.name.split(' ')[0];
  s.querySelector('.wa').href = url;
  f.style.display = 'none'; s.classList.add('show');
  s.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
document.querySelectorAll('.sent .again').forEach(b => b.addEventListener('click', () => {
  const s = b.closest('.sent'), f = s.parentElement.querySelector('form.enq'); f.reset(); f.style.display = ''; s.classList.remove('show');
}));
}
/* products page + story: gentle 3D turn of each pack as it scrolls past */
if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.utils.toArray('.prow [data-pack]').forEach((el, i) => gsap.fromTo(el, { rotateY: i % 2 ? 28 : -28, y: 60, scale: .9 },
    { rotateY: i % 2 ? -10 : 10, y: -30, scale: 1, ease: 'none', scrollTrigger: { trigger: el.closest('.prow'), start: 'top bottom', end: 'bottom top', scrub: 1 } }));
  gsap.utils.toArray('.chapter .pic').forEach(el => gsap.from(el, { clipPath: 'inset(18% 18% 18% 18% round 40px)', duration: 1.4, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%' } }));
}
