/* =============================================================
   Predios Inmobiliarios — Shared JS (main.js)
   ============================================================= */

// ---- Logo fallback (replaces inline onerror) ----
function handleLogoError(img) {
  img.parentElement.innerHTML =
    '<div style="font-family:serif;font-weight:700;color:#1E2A5E;font-size:.85rem;">Predios<br>Inmobiliarios</div>';
}

// ---- Hamburger menu ----
function initHamburger() {
  const btn = document.querySelector('.hb-btn, .hb');
  const menu = document.querySelector('.mm');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('op');
    const spans = btn.querySelectorAll('span');
    if (menu.classList.contains('op')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('op');
    btn.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }));
}

// ---- Nav scroll (index.html only — transparent → solid) ----
function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('sc', scrollY > 50), { passive: true });
}

// ---- Scroll-reveal animations ----
function initReveal() {
  const els = document.querySelectorAll('.reveal, .rl, .rr');
  if (!els.length) return;
  const obs = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('v'); }),
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );
  els.forEach(el => obs.observe(el));
}

// ---- Toast notifications (replaces all alert()) ----
let _toastTimer = null;
function showToast(msg, type = 'info') {
  let el = document.getElementById('_toast');
  if (!el) {
    el = document.createElement('div');
    el.id = '_toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = 'toast toast--visible';
  if (type === 'success') el.classList.add('toast--success');
  else if (type === 'error') el.classList.add('toast--error');
  else if (type === 'warning') el.classList.add('toast--warning');

  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { el.classList.remove('toast--visible'); }, 3500);
}

// ---- Currency formatter (COP) — shared across all pages ----
function fmtCOP(input) {
  const v = input.value.replace(/\D/g, '');
  input.value = v ? parseInt(v).toLocaleString('es-CO') : '';
}
// Aliases used in specific pages
const fmtCop     = fmtCOP;   // publicar.html
const fmtValor   = fmtCOP;   // simulador.html
const fmtSimCop  = fmtCOP;   // index.html

// ---- Init on DOM ready ----
document.addEventListener('DOMContentLoaded', () => {
  initHamburger();
  initNavScroll();
  initReveal();
});
