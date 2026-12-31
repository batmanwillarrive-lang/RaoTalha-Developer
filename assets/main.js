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
