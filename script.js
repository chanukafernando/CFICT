// Navbar: shrink on scroll + back-to-top button
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  toTop.classList.toggle('show', window.scrollY > 600);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Mobile menu
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Highlight the current section in the menu
const links = [...menu.querySelectorAll('a[href^="#"]')];
const sections = links.map(a => document.querySelector(a.getAttribute('href')));
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => s && spy.observe(s));

// Reveal on scroll
const revealObs = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
  });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 90 + 'ms';
  revealObs.observe(el);
});

// Count-up numbers
const countObs = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, start = performance.now(), dur = 1400;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
    obs.unobserve(el);
  });
}, { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));

// Hide the "Your photo here" label once a real image loads; keep it if the image is missing
document.querySelectorAll('.slot img').forEach(img => {
  const ok = () => img.parentElement.classList.remove('no-img');
  const fail = () => img.parentElement.classList.add('no-img');
  img.addEventListener('load', ok);
  img.addEventListener('error', fail);
  if (img.complete) (img.naturalWidth ? ok : fail)();
});

// Contact form: sends to submit.php (saved in the database)
const form = document.getElementById('form');
const note = document.getElementById('note');
form.addEventListener('submit', async e => {
  e.preventDefault();
  let valid = true;
  form.querySelectorAll('[required]').forEach(f => {
    const bad = !f.value.trim();
    f.classList.toggle('invalid', bad);
    if (bad) valid = false;
  });
  if (!valid) { note.textContent = 'Please fill in your name and phone number.'; return; }

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  note.textContent = 'Sending...';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const data = await res.json();
    note.textContent = data.message;
    if (data.ok) form.reset();
  } catch (err) {
    note.textContent = 'Could not send. Check your connection and try again.';
  }
  btn.disabled = false;
});

// ---------- Student login ----------
const modal = document.getElementById('modal');
const loginBtn = document.getElementById('loginBtn');
const authNote = document.getElementById('authNote');
const loginForm = document.getElementById('loginForm');
const zoneLink = document.getElementById('zoneLink');
let loggedIn = false;

function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  setMenu(false);
  setTimeout(() => loginForm.querySelector('input')?.focus(), 150);
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  authNote.textContent = '';
}
function setStudent(student) {
  loggedIn = !!student;
  zoneLink.hidden = !student;
  loginBtn.textContent = student ? 'Logout' : 'Login';
}

loginBtn.addEventListener('click', async () => {
  if (!loggedIn) return openModal();
  await fetch('auth.php?action=logout', { method: 'POST' });
  setStudent(null);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.getElementById('mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = loginForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  authNote.textContent = 'Please wait...';
  try {
    const res = await fetch('auth.php?action=login', { method: 'POST', body: new FormData(loginForm) });
    const data = await res.json();
    authNote.textContent = data.message;
    if (data.ok) {
      loginForm.reset();
      setStudent(data.student);
      setTimeout(() => { location.href = 'zone.html'; }, 500);   // separate My Zone page
      return;
    }
  } catch (err) {
    authNote.textContent = 'Could not connect. Check your connection and try again.';
  }
  btn.disabled = false;
});

// Already logged in from before?  (zone pages redirect here with ?login=1 when the session ended)
fetch('auth.php?action=me').then(r => r.json()).then(d => {
  setStudent(d.student);
  if (!d.student && new URLSearchParams(location.search).has('login')) openModal();
}).catch(() => {});

document.getElementById('year').textContent = new Date().getFullYear();
