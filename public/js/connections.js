/* ═══════════════════════════════════════════════════════════
   connections.js – Connections / Network module
   ═══════════════════════════════════════════════════════════ */

const Connections = (() => {
  let currentTab = 'all';
  let allConnections = [];

  // ── Load connections ───────────────────────────────────────
  async function load() {
    const container = document.getElementById('connections-list');

    if (!Auth.isLoggedIn()) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔐</div>
          <h3>Login Required</h3>
          <p>Please <a href="#" onclick="Auth.openModal('login');return false" style="color:var(--primary)">sign in</a> to see your network.</p>
        </div>`;
      return;
    }

    container.innerHTML = `<div class="loading-spinner"><div class="spinner"></div><p>Loading connections...</p></div>`;

    try {
      const data = await Api.connections.mine();
      allConnections = data.connections;

      // Update pending badge
      const pending = allConnections.filter(c => c.status === 'pending' && c.direction === 'received');
      const badge = document.getElementById('pending-badge');
      badge.textContent = pending.length;
      badge.style.display = pending.length ? 'inline' : 'none';

      renderTab(currentTab);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Error loading connections</h3><p>${err.message}</p></div>`;
    }
  }

  // ── Render tab ─────────────────────────────────────────────
  function renderTab(tab) {
    currentTab = tab;
    const container = document.getElementById('connections-list');
    let filtered;

    if (tab === 'all') {
      filtered = allConnections.filter(c => c.status === 'accepted');
    } else if (tab === 'pending') {
      filtered = allConnections.filter(c => c.status === 'pending' && c.direction === 'received');
    } else {
      filtered = allConnections.filter(c => c.status === 'pending' && c.direction === 'sent');
    }

    if (!filtered.length) {
      const msgs = {
        all: { icon: '🤝', h: 'No connections yet', p: 'Start connecting with alumni from the directory!' },
        pending: { icon: '📬', h: 'No pending requests', p: 'No one has sent you a connection request yet.' },
        sent: { icon: '📤', h: 'No sent requests', p: 'You have no outgoing connection requests.' }
      };
      const m = msgs[tab];
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">${m.icon}</div><h3>${m.h}</h3><p>${m.p}</p></div>`;
      return;
    }

    container.innerHTML = filtered.map(c => renderConnectionCard(c, tab)).join('');
    feather.replace();
  }

  // ── Render connection card ─────────────────────────────────
  function renderConnectionCard(conn, tab) {
    const u = conn.user || {};
    const actions = tab === 'pending' ? `
      <button class="btn btn-primary btn-sm" onclick="Connections.respond('${conn.id}', 'accepted')">
        <i data-feather="check"></i> Accept
      </button>
      <button class="btn btn-danger btn-sm" onclick="Connections.respond('${conn.id}', 'rejected')">
        <i data-feather="x"></i> Decline
      </button>
    ` : `<span class="connection-status status-${conn.status}">${conn.status === 'accepted' ? '✓ Connected' : '⏳ Pending'}</span>`;

    return `
      <div class="connection-card" id="conn-card-${conn.id}">
        <div class="avatar" style="background:${u.avatarColor||'#6366f1'}">${u.avatar||'?'}</div>
        <div class="connection-card-info">
          <div class="connection-card-name" onclick="Directory.openProfile('${u.id}')">${u.name||'Unknown'}</div>
          <div class="connection-card-sub">${u.jobTitle||''} ${u.company ? '@ ' + u.company : ''}</div>
          <div class="connection-card-sub" style="margin-top:2px">${u.department||''} ${u.graduationYear ? '• Class of ' + u.graduationYear : ''}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          ${actions}
        </div>
      </div>`;
  }

  // ── Respond to request ─────────────────────────────────────
  async function respond(connId, status) {
    try {
      await Api.connections.update(connId, status);
      showToast(status === 'accepted' ? 'Connection accepted! 🤝' : 'Request declined.', status === 'accepted' ? 'success' : 'info');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ── Init ───────────────────────────────────────────────────
  function init() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTab(btn.dataset.tab);
      });
    });
    document.addEventListener('auth:change', load);
  }

  return { init, load, respond };
})();
