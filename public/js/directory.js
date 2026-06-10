/* ═══════════════════════════════════════════════════════════
   directory.js – Alumni Directory module
   ═══════════════════════════════════════════════════════════ */

const Directory = (() => {
  let currentPage = 1;
  let currentFilters = {};
  let selectedAlumniId = null;
  let _modalBound = false;

  // ── Render alumni card ─────────────────────────────────────
  function renderCard(alumni) {
    const skills = (alumni.skills || []).slice(0, 3);
    const card = document.createElement('div');
    card.className = 'alumni-card';
    card.innerHTML = `
      <div class="alumni-card-top">
        <div class="avatar" style="background:${alumni.avatarColor || '#6366f1'}">${alumni.avatar || alumni.name.slice(0,2).toUpperCase()}</div>
        <div class="alumni-card-info">
          <div class="alumni-card-name">${alumni.name}</div>
          <div class="alumni-card-title">${alumni.jobTitle || ''}</div>
          <div class="alumni-card-company">${alumni.company ? `@ ${alumni.company}` : ''}</div>
        </div>
        ${alumni.isAvailableForMentoring ? `<span class="mentor-badge">✦ Mentor</span>` : ''}
      </div>
      <div class="alumni-card-dept">
        <i data-feather="book"></i>
        <span>${alumni.department || 'N/A'} &bull; Class of ${alumni.graduationYear || 'N/A'}</span>
      </div>
      <div class="skills-tags">
        ${skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
        ${alumni.skills && alumni.skills.length > 3 ? `<span class="skill-tag">+${alumni.skills.length - 3}</span>` : ''}
      </div>
      <div class="alumni-card-actions">
        <button class="btn btn-outline btn-sm w-full" onclick="Directory.openProfile('${alumni.id}')">
          View Profile
        </button>
      </div>
    `;
    card.addEventListener('click', (e) => {
      if (!e.target.closest('button')) Directory.openProfile(alumni.id);
    });
    return card;
  }

  // ── Load alumni ────────────────────────────────────────────
  async function load(filters = {}, page = 1) {
    const grid = document.getElementById('alumni-grid');
    grid.innerHTML = `<div class="loading-spinner"><div class="spinner"></div><p>Loading alumni...</p></div>`;

    try {
      const params = { ...filters, page, limit: 12 };
      const data = await Api.alumni.list(params);
      currentPage = data.page;

      const countEl = document.getElementById('result-count');
      countEl.innerHTML = `<strong>${data.total}</strong> alumni found`;

      grid.innerHTML = '';
      if (!data.alumni.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🔍</div><h3>No alumni found</h3><p>Try adjusting your filters.</p></div>`;
      } else {
        data.alumni.forEach(a => grid.appendChild(renderCard(a)));
      }

      feather.replace();
      renderPagination(data.page, data.pages);
    } catch (err) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">⚠️</div><h3>Error loading alumni</h3><p>${err.message}</p></div>`;
    }
  }

  // ── Pagination ─────────────────────────────────────────────
  function renderPagination(current, total) {
    const el = document.getElementById('pagination');
    if (total <= 1) { el.innerHTML = ''; return; }
    let html = '';
    if (current > 1) html += `<button class="page-btn" onclick="Directory.goPage(${current-1})">← Prev</button>`;
    for (let i = 1; i <= total; i++) {
      html += `<button class="page-btn${i===current?' active':''}" onclick="Directory.goPage(${i})">${i}</button>`;
    }
    if (current < total) html += `<button class="page-btn" onclick="Directory.goPage(${current+1})">Next →</button>`;
    el.innerHTML = html;
  }

  function goPage(page) { load(currentFilters, page); }

  // ── Filters ────────────────────────────────────────────────
  async function loadFilterOptions() {
    try {
      const [deptData, yearData] = await Promise.all([Api.alumni.depts(), Api.alumni.years()]);
      const deptSel = document.getElementById('filter-department');
      deptData.departments.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d; opt.textContent = d;
        deptSel.appendChild(opt);
      });
      const yearSel = document.getElementById('filter-year');
      yearData.years.forEach(y => {
        const opt = document.createElement('option');
        opt.value = y; opt.textContent = `Class of ${y}`;
        yearSel.appendChild(opt);
      });
    } catch {}
  }

  function applyFilters() {
    currentFilters = {
      search:       document.getElementById('filter-search').value.trim(),
      department:   document.getElementById('filter-department').value,
      graduationYear: document.getElementById('filter-year').value,
      mentoring:    document.getElementById('filter-mentoring').checked ? 'true' : '',
    };
    Object.keys(currentFilters).forEach(k => { if (!currentFilters[k]) delete currentFilters[k]; });
    load(currentFilters, 1);
  }

  function clearFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-department').value = '';
    document.getElementById('filter-year').value = '';
    document.getElementById('filter-mentoring').checked = false;
    currentFilters = {};
    load({}, 1);
  }

  // ── Open Alumni Profile Modal ──────────────────────────────
  async function openProfile(alumniId) {
    // Auto-init modal event listeners if Directory page hasn't been visited yet
    if (!_modalBound) _bindModalEvents();

    selectedAlumniId = alumniId;
    const modal = document.getElementById('alumni-profile-modal');
    const content = document.getElementById('alumni-modal-content');
    modal.classList.add('open');
    content.innerHTML = `<div class="loading-spinner"><div class="spinner"></div><p>Loading profile...</p></div>`;

    try {
      const data = await Api.users.getById(alumniId);
      const a = data.user;

      let connStatus = 'none';
      let connId = null;
      if (Auth.isLoggedIn() && Auth.getUser().id !== alumniId) {
        try {
          const cs = await Api.connections.status(alumniId);
          connStatus = cs.status;
          connId = cs.connection ? cs.connection.id : null;
        } catch {}
      }

      const connectBtn = Auth.isLoggedIn() && Auth.getUser().id !== alumniId
        ? getConnectButton(connStatus, alumniId, connId)
        : '';

      content.innerHTML = `
        <div class="alumni-modal-top">
          <div class="avatar avatar-lg" style="background:${a.avatarColor || '#6366f1'}">${a.avatar}</div>
          <div>
            <div class="alumni-modal-name">${a.name}</div>
            <div class="alumni-modal-title">${a.jobTitle || ''}</div>
            <div class="alumni-modal-company">${a.company ? `@ ${a.company}` : ''}</div>
            ${a.location ? `<div style="font-size:0.8rem;color:var(--text-dim);margin-top:4px">📍 ${a.location}</div>` : ''}
            ${a.isAvailableForMentoring ? `<span class="mentor-badge" style="margin-top:8px;display:inline-flex">✦ Available for Mentoring</span>` : ''}
          </div>
        </div>
        <div class="alumni-modal-section">
          <h4>About</h4>
          <p style="font-size:0.9rem;color:var(--text-muted);line-height:1.7">${a.bio || 'No bio provided.'}</p>
        </div>
        <div class="alumni-modal-section">
          <h4>Details</h4>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${a.department ? `<div style="font-size:0.875rem;color:var(--text-muted)">🎓 ${a.department} &bull; Class of ${a.graduationYear}</div>` : ''}
          </div>
        </div>
        ${a.skills && a.skills.length ? `
        <div class="alumni-modal-section">
          <h4>Skills</h4>
          <div class="skills-tags">${a.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>
        </div>` : ''}
        <div class="alumni-modal-actions">
          ${connectBtn}
          ${a.linkedin ? `<a href="${a.linkedin}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><i data-feather="linkedin"></i> LinkedIn</a>` : ''}
          ${a.github ? `<a href="${a.github}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><i data-feather="github"></i> GitHub</a>` : ''}
        </div>
      `;
      feather.replace();
    } catch (err) {
      content.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Failed to load profile</h3></div>`;
    }
  }

  function getConnectButton(status, alumniId, connId) {
    if (status === 'none') {
      return `<button class="btn btn-primary btn-sm" onclick="Directory.sendConnect('${alumniId}')"><i data-feather="user-plus"></i> Connect</button>`;
    } else if (status === 'pending') {
      return `<button class="btn btn-outline btn-sm" disabled>⏳ Request Sent</button>`;
    } else if (status === 'accepted') {
      return `<button class="btn btn-outline btn-sm" disabled>✓ Connected</button>`;
    }
    return '';
  }

  async function sendConnect(alumniId) {
    if (!Auth.isLoggedIn()) { Auth.openModal('login'); return; }
    try {
      await Api.connections.request(alumniId);
      showToast('Connection request sent! 🤝', 'success');
      openProfile(alumniId);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ── Bind modal events (called once, from any page) ────────
  function _bindModalEvents() {
    if (_modalBound) return;
    _modalBound = true;
    document.getElementById('btn-close-alumni-modal').addEventListener('click', () => {
      document.getElementById('alumni-profile-modal').classList.remove('open');
    });
    document.getElementById('alumni-profile-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });
  }

  // ── Init ───────────────────────────────────────────────
  function init() {
    loadFilterOptions();
    load({}, 1);

    document.getElementById('btn-apply-filters').addEventListener('click', applyFilters);
    document.getElementById('btn-clear-filters').addEventListener('click', clearFilters);
    document.getElementById('filter-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') applyFilters(); });
    document.getElementById('btn-toggle-filters').addEventListener('click', () => {
      document.getElementById('filters-sidebar').classList.toggle('open');
    });
    _bindModalEvents();
  }

  return { init, load, goPage, openProfile, sendConnect };
})();
