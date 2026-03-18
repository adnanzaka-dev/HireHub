function handleSearch() {
  const keyword = document.getElementById('searchInput').value.trim();
  const dept    = document.getElementById('deptFilter').value;

  if (keyword === '' && dept === '') {
    showToast('⚠️ Please enter a keyword or select a department!', 'warn');
    return;
  }

  const msg = `Searching: "${keyword || 'All Jobs'}" in ${dept || 'All Departments'}`;
  showToast('🔍 ' + msg, 'info');
}

document.addEventListener('DOMContentLoaded', function () {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') handleSearch();
    });
  }

  animateStats();

  highlightActiveNav();
});

function showToast(message, type = 'info') {

  const existing = document.getElementById('hh-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'hh-toast';
  toast.textContent = message;

  const colors = {
    info: { bg: '#111111', color: '#ffffff' },
    warn: { bg: '#c0392b', color: '#ffffff' },
    success: { bg: '#1e8a4c', color: '#ffffff' },
  };

  const c = colors[type] || colors.info;

  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    left:         '50%',
    transform:    'translateX(-50%)',
    background:   c.bg,
    color:        c.color,
    padding:      '13px 28px',
    fontFamily:   "'Syne', sans-serif",
    fontWeight:   '700',
    fontSize:     '0.9rem',
    zIndex:       '9999',
    letterSpacing:'0.3px',
    boxShadow:    '4px 4px 0 rgba(0,0,0,0.3)',
    opacity:      '0',
    transition:   'opacity 0.3s ease',
    maxWidth:     '90vw',
    textAlign:    'center',
    border:       '2px solid rgba(255,255,255,0.15)',
  });

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => { toast.style.opacity = '1'; });
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function animateStats() {
  const stats = document.querySelectorAll('.stat-num');

  const targets = {
    '500+':    { end: 500,   suffix: '+' },
    '200+':    { end: 200,   suffix: '+' },
    '10,000+': { end: 10000, suffix: '+' },
    '95%':     { end: 95,    suffix: '%' },
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el  = entry.target;
        const key = el.textContent.trim();
        const def = targets[key];
        if (!def) return;

        let current = 0;
        const step  = Math.ceil(def.end / 60);
        const timer = setInterval(() => {
          current += step;
          if (current >= def.end) {
            current = def.end;
            clearInterval(timer);
          }
          el.textContent = (current >= 1000
            ? (current / 1000).toFixed(0) + ',000'
            : current) + def.suffix;
        }, 25);

        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(s => observer.observe(s));
}

function highlightActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.includes(current)) {
      link.classList.add('nav-active');
    }
  });
}
