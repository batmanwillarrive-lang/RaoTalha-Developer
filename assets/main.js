const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
root.classList.add('js');

// Menu
const burger = document.querySelector('.burger');
function setMenu(open) {
  root.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
burger.addEventListener('click', () => setMenu(!root.classList.contains('open')));
$$('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); } });

// Services panels
const panels = $$('.pn');
panels.forEach(p => p.querySelector('button').addEventListener('click', () => {
  panels.forEach(q => {
    q.classList.toggle('on', q === p);
    q.querySelector('button').setAttribute('aria-expanded', q === p);
  });
}));

// Technology tabs
const tabs = $$('[role=tab]');
function pick(t) {
  tabs.forEach(x => {
    const on = x === t;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(t));
  t.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const n = tabs[(i + d + tabs.length) % tabs.length];
    pick(n); n.focus();
  });
});

// Contact form: opens WhatsApp with the message filled in
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = ['Hi Talha, I have a project for you.', '', 'Name: ' + d.get('name'), 'Email: ' + d.get('email'),
    d.get('phone') ? 'Phone: ' + d.get('phone') : null, '', d.get('message')].filter(x => x !== null).join('\n');
  window.open('https://wa.me/923283600656?text=' + encodeURIComponent(text), '_blank', 'noopener');
});

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.rv').forEach(el => io.observe(el));
$$('.proj').forEach(el => io.observe(el));

// Motion extras
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// Headline: words slide in one by one
const h1 = document.querySelector('h1');
if (!calm) {
  const words = h1.textContent.split(' ');
  h1.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span'), t = document.createElement('i');
    s.className = 'w'; t.textContent = w; t.style.setProperty('--i', i);
    s.append(t); h1.append(s, ' ');
  });
}

// Scroll progress bar, and marquees that speed up while scrolling
const bar = document.createElement('div');
bar.className = 'bar'; document.body.append(bar);
let lastY = scrollY, speed = 0, ticking = false;
const marquees = $$('.mq-t');
function onFrame() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  speed += (Math.min(Math.abs(scrollY - lastY) / 9, 6) - speed) * .14;
  lastY = scrollY;
  if (!calm) marquees.forEach(m => { const a = m.getAnimations()[0]; if (a) a.playbackRate = 1 + speed; });
  if (speed > .02) requestAnimationFrame(onFrame); else ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });

// Count up
const num = document.querySelector('[data-n]');
if (!calm) new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return;
  o.disconnect();
  num.style.minWidth = num.offsetWidth + 'px';
  const end = +num.dataset.n, t0 = performance.now();
  (function step(t) {
    const p = Math.min(1, Math.max(0, (t - t0) / 1600));
    num.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + '+';
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}, { threshold: .5 }).observe(num);

if (fine && !calm) {
  // Crystals follow the mouse, each at its own depth
  const hero = document.querySelector('.hero'), cry = document.querySelector('.cry');
  const shards = $$('.cry g'), depth = [26, 16, 38, 20, 30];
  let tx = 0, ty = 0, x = 0, y = 0, live = false;
  const move = () => {
    x += (tx - x) * .08; y += (ty - y) * .08;
    cry.style.transform = `perspective(1100px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    shards.forEach((g, i) => { g.style.translate = `${x * depth[i]}px ${y * depth[i]}px`; });
    live = Math.abs(tx - x) + Math.abs(ty - y) > .002;
    if (live) requestAnimationFrame(move);
  };
  const aim = (a, b) => { tx = a; ty = b; if (!live) { live = true; requestAnimationFrame(move); } };
  hero.addEventListener('pointermove', e => aim(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
  hero.addEventListener('pointerleave', () => aim(0, 0));

  // Light follows the mouse on cards
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  // "Visit" bubble over projects that have a live site
  const cur = document.querySelector('.cur');
  $$('.pv a, .mini').forEach(a => {
    a.addEventListener('pointermove', e => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cur.classList.add('on'); });
    a.addEventListener('pointerleave', () => cur.classList.remove('on'));
  });
  addEventListener('scroll', () => cur.classList.remove('on'), { passive: true });
}
