/* =========================================================
   EMBER & ASH — Interactions
========================================================= */
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Preloader ---------- */
window.addEventListener('load', () => {
  const tl = gsap.timeline({
    onComplete: () => document.getElementById('preloader').style.display = 'none'
  });
  tl.to('.preloader__bar span', { width: '100%', duration: 1.1, ease: 'power2.inOut' })
    .to('.preloader__mark', { opacity: 0, duration: .4 }, '-=.1')
    .to('.preloader', { yPercent: -100, duration: .7, ease: 'power3.inOut' }, '-=.2')
    .call(runHeroIntro);
});

/* ---------- Hero intro ---------- */
function runHeroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.to('.hero__title .word', { yPercent: 0, duration: 1.1, stagger: .12 }, 0)
    .to('.hero__eyebrow', { opacity: 1, y: 0, duration: .8 }, .3)
    .to('.hero__sub', { opacity: 1, y: 0, duration: .8 }, .5)
    .to('.hero__actions', { opacity: 1, y: 0, duration: .8 }, .65);
}
gsap.set('.hero__title .word', { yPercent: 110 });
gsap.set('.hero__title .line', { });

/* ---------- Custom cursor ---------- */
const cursor = document.getElementById('cursor');
if (window.matchMedia('(min-width:901px)').matches) {
  window.addEventListener('mousemove', e => {
    gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: .15, ease: 'power2.out' });
  });
  document.querySelectorAll('a, button, .dish, .menu-card, .review, .gallery__item').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('grow'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('grow'));
  });
}

/* ---------- Nav scroll state ---------- */
const nav = document.getElementById('nav');
ScrollTrigger.create({
  start: 'top -80',
  end: 99999,
  onUpdate: self => nav.classList.toggle('scrolled', self.scroll() > 80)
});

/* ---------- Mobile menu ---------- */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  burger.classList.toggle('active');
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

/* ---------- Scroll reveals ---------- */
gsap.utils.toArray('.reveal-up').forEach(el => {
  gsap.to(el, {
    opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' }
  });
});
gsap.utils.toArray('.reveal-line').forEach(el => {
  if (el.closest('.hero')) return; // handled by hero intro
  gsap.to(el, {
    opacity: 1, y: 0, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 90%' }
  });
});

/* stagger dish/gallery/review/menu-card groups slightly */
[['.dishes__grid', '.dish'], ['.gallery__grid', '.gallery__item'], ['.reviews__track', '.review']].forEach(([parent, child]) => {
  const items = document.querySelectorAll(`${parent} ${child}`);
  gsap.set(items, { opacity: 0, y: 36 });
  gsap.to(items, {
    opacity: 1, y: 0, duration: .9, stagger: .1, ease: 'power3.out',
    scrollTrigger: { trigger: parent, start: 'top 82%' }
  });
});

/* ---------- Animated counters ---------- */
document.querySelectorAll('.stat__num').forEach(el => {
  const target = parseInt(el.dataset.count, 10);
  const counter = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () => {
      gsap.to(counter, {
        val: target, duration: 1.8, ease: 'power2.out',
        onUpdate: () => el.textContent = Math.round(counter.val)
      });
    }
  });
});

/* ---------- Hero parallax ---------- */
gsap.to('.hero__bg img', {
  yPercent: 16, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
});

/* ---------- Floating ember particles (hero canvas) ---------- */
(function embers() {
  const canvas = document.getElementById('emberCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  const COUNT = reduceMotion ? 0 : 46;

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function Particle() {
    this.reset(true);
  }
  Particle.prototype.reset = function (initial) {
    this.x = Math.random() * w;
    this.y = initial ? Math.random() * h : h + 20;
    this.r = Math.random() * 2 + .6;
    this.speed = Math.random() * .6 + .25;
    this.drift = (Math.random() - .5) * .5;
    this.alpha = Math.random() * .5 + .3;
    this.flicker = Math.random() * .02 + .01;
  };

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.y -= p.speed;
      p.x += Math.sin(p.y * 0.01) * p.drift;
      p.alpha += (Math.random() - .5) * p.flicker;
      p.alpha = Math.max(.15, Math.min(.75, p.alpha));
      if (p.y < -20) p.reset(false);

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, `rgba(232,114,44,${p.alpha})`);
      grad.addColorStop(1, 'rgba(232,114,44,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  if (!reduceMotion) draw();
})();

/* ---------- Menu tabs ---------- */
const tabs = document.querySelectorAll('.menu__tab');
const panels = document.querySelectorAll('.menu__panel');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.querySelector(`.menu__panel[data-panel="${tab.dataset.tab}"]`);
    panel.classList.add('active');
    gsap.fromTo(panel.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, stagger: .06, ease: 'power2.out' });
  });
});

/* ---------- Reservation form ---------- */
const reserveForm = document.getElementById('reserveForm');
const formNote = document.getElementById('formNote');
reserveForm.addEventListener('submit', e => {
  e.preventDefault();
  formNote.textContent = 'Thank you — your request has been received. We\'ll confirm by phone shortly.';
  formNote.style.color = 'var(--ember-glow)';
  gsap.fromTo(formNote, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .5 });
  reserveForm.reset();
});

/* ---------- Newsletter ---------- */
const newsletterForm = document.getElementById('newsletterForm');
newsletterForm.addEventListener('submit', e => {
  e.preventDefault();
  const btn = newsletterForm.querySelector('button');
  btn.textContent = '✓';
  newsletterForm.reset();
  setTimeout(() => btn.textContent = '→', 2200);
});

/* ---------- Smooth-ish scroll for in-page nav links ---------- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    gsap.to(window, { duration: 1.1, scrollTo: { y: target, offsetY: 70 }, ease: 'power3.inOut' });
  });
});
