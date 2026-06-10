/* ═══════════════════════════════════════════════════════════
   app.js – Main Application orchestrator
   ═══════════════════════════════════════════════════════════ */

// ── Global Toast helper ────────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = {
    success: 'check-circle',
    error:   'alert-circle',
    info:    'info'
  };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i data-feather="${icons[type] || 'info'}"></i><span class="toast-msg">${message}</span>`;
  container.appendChild(toast);
  feather.replace();

  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ── Counter animation ──────────────────────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const duration = 1500;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current).toLocaleString();
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

// ── App router ─────────────────────────────────────────────────────────────────
const App = (() => {
  const pages = ['home', 'directory', 'feed', 'connections', 'profile'];
  let activePageId = 'home';
  let directoryLoaded = false;
  let feedLoaded = false;

  function navigate(pageId) {
    if (!pages.includes(pageId)) return;

    // Auth guard
    if ((pageId === 'connections' || pageId === 'profile') && !Auth.isLoggedIn()) {
      Auth.openModal('login');
      return;
    }

    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    // Show target page
    const pageEl = document.getElementById(`page-${pageId}`);
    if (pageEl) pageEl.classList.add('active');
    const navLink = document.querySelector(`[data-page="${pageId}"]`);
    if (navLink) navLink.classList.add('active');

    activePageId = pageId;

    // Close mobile menu
    document.getElementById('nav-links').classList.remove('open');
    document.getElementById('hamburger').classList.remove('open');

    // Lazy-load content
    if (pageId === 'directory' && !directoryLoaded) {
      directoryLoaded = true;
      Directory.init();
    } else if (pageId === 'directory') {
      Directory.load({}, 1);
    }

    if (pageId === 'feed') {
      if (!feedLoaded) { feedLoaded = true; Feed.init(); }
      Feed.load();
    }

    if (pageId === 'connections') {
      Connections.load();
    }

    if (pageId === 'profile') {
      Profile.load();
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    // Nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(link.dataset.page);
      });
    });

    // Logo -> home
    document.getElementById('nav-logo-btn').addEventListener('click', (e) => {
      e.preventDefault(); navigate('home');
    });

    // Hero buttons
    document.getElementById('btn-get-started').addEventListener('click', () => {
      if (Auth.isLoggedIn()) navigate('directory');
      else Auth.openModal('register');
    });
    document.getElementById('btn-explore-directory').addEventListener('click', () => navigate('directory'));
    document.getElementById('btn-view-all-alumni').addEventListener('click', () => navigate('directory'));
    document.getElementById('btn-cta-join').addEventListener('click', () => {
      if (Auth.isLoggedIn()) navigate('feed');
      else Auth.openModal('register');
    });

    // Hamburger
    document.getElementById('hamburger').addEventListener('click', () => {
      document.getElementById('hamburger').classList.toggle('open');
      document.getElementById('nav-links').classList.toggle('open');
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
      document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  return { init, navigate };
})();

// ── Load featured alumni on home ───────────────────────────────────────────────
async function loadFeaturedAlumni() {
  try {
    const data = await Api.alumni.list({ limit: 3, page: 1 });
    const container = document.getElementById('featured-alumni');
    container.innerHTML = '';
    data.alumni.forEach(a => {
      const card = document.createElement('div');
      card.className = 'alumni-card';
      card.innerHTML = `
        <div class="alumni-card-top">
          <div class="avatar" style="background:${a.avatarColor||'#6366f1'}">${a.avatar}</div>
          <div class="alumni-card-info">
            <div class="alumni-card-name">${a.name}</div>
            <div class="alumni-card-title">${a.jobTitle || ''}</div>
            <div class="alumni-card-company">${a.company ? '@ ' + a.company : ''}</div>
          </div>
          ${a.isAvailableForMentoring ? `<span class="mentor-badge">✦ Mentor</span>` : ''}
        </div>
        <div class="alumni-card-dept">
          <i data-feather="book"></i>
          <span>${a.department} &bull; Class of ${a.graduationYear}</span>
        </div>
        <div class="skills-tags">
          ${(a.skills||[]).slice(0,3).map(s=>`<span class="skill-tag">${s}</span>`).join('')}
        </div>
        <div class="alumni-card-actions">
          <button class="btn btn-outline btn-sm w-full" onclick="Directory.openProfile('${a.id}')">View Profile</button>
        </div>
      `;
      container.appendChild(card);
    });
    feather.replace();
  } catch {}
}

// ── Bootstrap ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // Init modules
  Auth.bindEvents();
  App.init();
  Profile.init();
  Connections.init();
  // Bind alumni profile modal events immediately so openProfile()
  // works from Feed and Connections pages even before Directory is visited
  Directory.init && (() => {
    // Only bind modal, not the full directory load
    const closeBtn = document.getElementById('btn-close-alumni-modal');
    if (closeBtn && !closeBtn._bound) {
      closeBtn._bound = true;
      closeBtn.addEventListener('click', () =>
        document.getElementById('alumni-profile-modal').classList.remove('open')
      );
      document.getElementById('alumni-profile-modal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
      });
    }
  })();

  // Verify auth
  await Auth.init();

  // Load home content
  loadFeaturedAlumni();

  // Counter animation with IntersectionObserver
  const statsEl = document.getElementById('hero-stats');
  if (statsEl) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { animateCounters(); observer.disconnect(); } });
    }, { threshold: 0.5 });
    observer.observe(statsEl);
  }

  // Hide loader
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    feather.replace();
  }, 600);
});
