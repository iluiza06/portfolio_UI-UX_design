

// ===== Tema (Auto/Light/Dark, persistência e reação ao sistema) =====
const root = document.documentElement;
const media = window.matchMedia('(prefers-color-scheme: dark)');
const modeKey = 'themeMode'; // 'auto' | 'light' | 'dark'

function computeTheme(mode) {
    if (mode === 'light') return 'light';
    if (mode === 'dark') return 'dark';
    // auto -> segue sistema
    return media.matches ? 'dark' : 'light';
}

function applyThemeMode(mode) {
    const theme = computeTheme(mode);
    root.setAttribute('data-theme', theme);
    localStorage.setItem(modeKey, mode);
    const btn = document.getElementById('themeToggle');
    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (btn) { btn.setAttribute('aria-pressed', String(theme === 'dark')); }
    if (icon && text) {
        if (mode === 'auto') {
            icon.textContent = '🌀';
            text.textContent = 'Auto';
        } else if (mode === 'dark') {
            icon.textContent = '🌙';
            text.textContent = 'Escuro';   // mostra o estado atual
        } else {
            icon.textContent = '☀️';
            text.textContent = 'Claro';    // mostra o estado atual
        }
    }
    // mostra/oculta efeitos de galáxia apenas no dark
    document.querySelector('.galaxy-wrap').style.display = theme === 'dark' ? 'block' : 'none';
}

// estado inicial
let currentMode = localStorage.getItem(modeKey) || 'auto';
applyThemeMode(currentMode);

// reagir quando o sistema muda (só no modo auto)
media.addEventListener('change', () => {
    if (currentMode === 'auto') applyThemeMode('auto');
});

// alternância do botão (auto -> dark -> light -> auto)
document.getElementById('themeToggle').addEventListener('click', () => {
    currentMode = currentMode === 'auto' ? 'dark' : currentMode === 'dark' ? 'light' : 'auto';
    applyThemeMode(currentMode);
});

// Ano no rodapé
document.getElementById('y').textContent = new Date().getFullYear();

// Filtros de projetos
const chips = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('#grid-projects .card');
chips.forEach(c => c.addEventListener('click', () => {
    const tag = c.getAttribute('data-filter');
    cards.forEach(card => {
        const ok = tag === 'all' || card.getAttribute('data-tags').includes(tag);
        card.style.display = ok ? '' : 'none';
    });
}));

// Modais nativos
document.querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.open).showModal());
});
document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('dialog').close());
});

// ===== Scroll reveal =====
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Parallax hover (cards) =====
function parallaxify(card) {
    const inner = card.querySelector('.thumb') || card;
    function move(e) {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `translateY(-6px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
        inner.style.transform = `translateZ(0) scale(1.02)`;
    }
    function reset() { card.style.transform = ''; inner.style.transform = ''; }
    card.addEventListener('mousemove', move);
    card.addEventListener('mouseleave', reset);
}
document.querySelectorAll('.parallax').forEach(parallaxify);

// ===== Starfield (bolinhas passando) =====
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
let W, H, stars;
function resize() {
    const dpr = window.devicePixelRatio || 1;
    W = canvas.width = Math.floor(innerWidth * dpr);
    H = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // density relative to viewport
    const count = Math.min(160, Math.floor((innerWidth * innerHeight) / 12000));
    stars = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.6 + .4,
        a: Math.random() * 0.6 + 0.4,
        vx: (Math.random() * 0.6 + 0.1) * (Math.random() < .5 ? 1 : -1),
        vy: (Math.random() * 0.3 + 0.05) * (Math.random() < .5 ? 1 : -1)
    }));
}
function tick() {
    if (root.getAttribute('data-theme') !== 'dark') { requestAnimationFrame(tick); return; }
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of stars) {
        s.x += s.vx; s.y += s.vy;
        if (s.x < -10) s.x = innerWidth + 10; if (s.x > innerWidth + 10) s.x = -10;
        if (s.y < -10) s.y = innerHeight + 10; if (s.y > innerHeight + 10) s.y = -10;
        ctx.globalAlpha = s.a; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    }
    requestAnimationFrame(tick);
}
window.addEventListener('resize', resize);
resize(); tick();

// menu mobile
const btn = document.getElementById('btnMenu');
const menu = document.getElementById('menu');
btn?.addEventListener('click', () => menu.classList.toggle('show'));

// envio do formulário
document.getElementById('form-contato')?.addEventListener('submit', (e) => {
  e.preventDefault();
  alert('Obrigado por entrar em contato! 🚀');
  e.target.reset();
});

// Baixar CV como PDF (usa impressão do navegador)
document.getElementById('btnPdf')?.addEventListener('click', () => {
  // força modo claro no PDF (fica mais "currículo")
  const prevMode = localStorage.getItem('themeMode') || 'auto';
  applyThemeMode('light');

  // dá um tempinho pro CSS aplicar antes de imprimir
  setTimeout(() => {
    window.print();
    applyThemeMode(prevMode);
  }, 250);
});


// offset para não esconder a seção atrás da navbar (mobile/desktop)
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    const navH = document.querySelector('.nav')?.offsetHeight || 0;
    const y = target.getBoundingClientRect().top + window.scrollY - navH - 10;

    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});
