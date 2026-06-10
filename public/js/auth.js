/* ═══════════════════════════════════════════════════════════
   auth.js – Authentication module
   ═══════════════════════════════════════════════════════════ */

const Auth = (() => {
  let currentUser = null;

  // ── Getters ────────────────────────────────────────────────
  function getUser()      { return currentUser; }
  function isLoggedIn()   { return !!currentUser; }
  function getToken()     { return localStorage.getItem('ac_token'); }

  // ── Set user ───────────────────────────────────────────────
  function setUser(user, token) {
    currentUser = user;
    if (token) localStorage.setItem('ac_token', token);
    updateNavUI();
    document.dispatchEvent(new CustomEvent('auth:change', { detail: { user } }));
  }

  // ── Clear user ─────────────────────────────────────────────
  function clearUser() {
    currentUser = null;
    localStorage.removeItem('ac_token');
    updateNavUI();
    document.dispatchEvent(new CustomEvent('auth:change', { detail: { user: null } }));
  }

  // ── Update nav UI ──────────────────────────────────────────
  function updateNavUI() {
    const guestEl = document.getElementById('nav-guest');
    const userEl  = document.getElementById('nav-user');
    const avatarEl = document.getElementById('nav-avatar');

    if (currentUser) {
      guestEl.classList.add('hidden');
      userEl.classList.remove('hidden');
      if (avatarEl) {
        avatarEl.textContent = currentUser.avatar || currentUser.name.slice(0, 2).toUpperCase();
        avatarEl.style.background = currentUser.avatarColor || 'var(--gradient)';
      }
    } else {
      guestEl.classList.remove('hidden');
      userEl.classList.add('hidden');
    }
  }

  // ── Verify stored token on load ────────────────────────────
  async function init() {
    const token = getToken();
    if (!token) return;
    try {
      const data = await Api.auth.verify();
      if (data.success) setUser(data.user, token);
    } catch {
      clearUser();
    }
  }

  // ── Open/close modal ───────────────────────────────────────
  function openModal(tab = 'login') {
    const modal = document.getElementById('auth-modal');
    modal.classList.add('open');
    switchTab(tab);
  }

  function closeModal() {
    document.getElementById('auth-modal').classList.remove('open');
  }

  function switchTab(tab) {
    document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
    document.getElementById('register-form').classList.toggle('hidden', tab !== 'register');
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  }

  // ── Handle login ───────────────────────────────────────────
  async function handleLogin(e) {
    e.preventDefault();
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('btn-login-submit');

    btn.disabled = true; btn.textContent = 'Signing in...';

    try {
      const data = await Api.auth.login({ email, password });
      setUser(data.user, data.token);
      closeModal();
      showToast('Welcome back, ' + data.user.name + '! 👋', 'success');
      document.getElementById('login-form').reset();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i data-feather="log-in"></i> Sign In'; feather.replace();
    }
  }

  // ── Handle register ────────────────────────────────────────
  async function handleRegister(e) {
    e.preventDefault();
    const payload = {
      name:           document.getElementById('reg-name').value.trim(),
      email:          document.getElementById('reg-email').value.trim(),
      password:       document.getElementById('reg-password').value,
      role:           document.getElementById('reg-role').value,
      department:     document.getElementById('reg-dept').value.trim(),
      graduationYear: document.getElementById('reg-year').value || null,
    };
    const btn = document.getElementById('btn-register-submit');
    btn.disabled = true; btn.textContent = 'Creating account...';

    try {
      const data = await Api.auth.register(payload);
      setUser(data.user, data.token);
      closeModal();
      showToast('Account created! Welcome, ' + data.user.name + '! 🎉', 'success');
      document.getElementById('register-form').reset();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i data-feather="user-plus"></i> Create Account'; feather.replace();
    }
  }

  // ── Logout ─────────────────────────────────────────────────
  function logout() {
    clearUser();
    App.navigate('home');
    showToast('You have been signed out.', 'info');
  }

  // ── Bind events ────────────────────────────────────────────
  function bindEvents() {
    document.getElementById('btn-login-nav').addEventListener('click', () => openModal('login'));
    document.getElementById('btn-register-nav').addEventListener('click', () => openModal('register'));
    document.getElementById('btn-close-auth').addEventListener('click', closeModal);
    document.getElementById('tab-login').addEventListener('click', () => switchTab('login'));
    document.getElementById('tab-register').addEventListener('click', () => switchTab('register'));
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('auth-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModal();
    });

    // Nav avatar -> toggle dropdown
    const avatarEl = document.getElementById('nav-avatar');
    const dropdown = document.getElementById('user-dropdown');
    avatarEl.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => dropdown.classList.remove('open'));

    // Dropdown items
    document.getElementById('dd-profile').addEventListener('click', (e) => {
      e.preventDefault(); dropdown.classList.remove('open');
      if (isLoggedIn()) App.navigate('profile');
    });
    document.getElementById('dd-logout').addEventListener('click', (e) => {
      e.preventDefault(); dropdown.classList.remove('open');
      logout();
    });
  }

  return { init, getUser, isLoggedIn, getToken, setUser, clearUser, openModal, logout, bindEvents };
})();
