/* ═══════════════════════════════════════════════════════════
   api.js – Centralised API helper
   ═══════════════════════════════════════════════════════════ */

const BASE_URL = '/api';

const Api = {
  /** Get stored token */
  getToken() {
    return localStorage.getItem('ac_token');
  },

  /** Build auth headers */
  headers(extra = {}) {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extra
    };
  },

  /** Generic fetch wrapper */
  async request(method, path, body = null) {
    const opts = {
      method,
      headers: this.headers(),
    };
    if (body) opts.body = JSON.stringify(body);

    try {
      const res = await fetch(`${BASE_URL}${path}`, opts);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
      return data;
    } catch (err) {
      throw err;
    }
  },

  get:    (path)        => Api.request('GET',    path),
  post:   (path, body)  => Api.request('POST',   path, body),
  put:    (path, body)  => Api.request('PUT',    path, body),
  delete: (path)        => Api.request('DELETE', path),

  // ── Auth ─────────────────────────────────────────────────
  auth: {
    login:    (data) => Api.post('/auth/login',    data),
    register: (data) => Api.post('/auth/register', data),
    verify:   ()     => Api.get('/auth/verify'),
  },

  // ── Users ─────────────────────────────────────────────────
  users: {
    me:     ()     => Api.get('/users/me'),
    getById:(id)   => Api.get(`/users/${id}`),
    update: (data) => Api.put('/users/me', data),
    search: (q)    => Api.get(`/users?${new URLSearchParams(q)}`),
  },

  // ── Alumni ────────────────────────────────────────────────
  alumni: {
    list:    (params) => Api.get(`/alumni?${new URLSearchParams(params)}`),
    stats:   ()       => Api.get('/alumni/stats'),
    depts:   ()       => Api.get('/alumni/departments'),
    years:   ()       => Api.get('/alumni/years'),
  },

  // ── Connections ───────────────────────────────────────────
  connections: {
    request: (toId)         => Api.post('/connections/request', { toId }),
    update:  (id, status)   => Api.put(`/connections/${id}`, { status }),
    mine:    ()             => Api.get('/connections/me'),
    status:  (userId)       => Api.get(`/connections/status/${userId}`),
  },

  // ── Posts ─────────────────────────────────────────────────
  posts: {
    feed:    (params) => Api.get(`/posts?${new URLSearchParams(params)}`),
    create:  (data)   => Api.post('/posts', data),
    like:    (id)     => Api.post(`/posts/${id}/like`),
    comment: (id, c)  => Api.post(`/posts/${id}/comment`, { content: c }),
    delete:  (id)     => Api.delete(`/posts/${id}`),
  },
};
