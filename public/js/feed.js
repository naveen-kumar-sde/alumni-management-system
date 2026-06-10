/* ═══════════════════════════════════════════════════════════
   feed.js – Community Feed module
   ═══════════════════════════════════════════════════════════ */

const Feed = (() => {
  let openCommentPostId = null;

  // ── Time formatter ─────────────────────────────────────────
  function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // ── Render post ────────────────────────────────────────────
  function renderPost(post) {
    const a = post.author || {};
    const isOwner = Auth.isLoggedIn() && Auth.getUser().id === post.authorId;

    const card = document.createElement('div');
    card.className = 'post-card';
    card.id = `post-${post.id}`;

    const commentsHtml = (post.comments || []).slice(-3).map(c => {
      const cu = c.author || db_users_cache[c.authorId] || {};
      return `
        <div class="comment">
          <div class="comment-avatar" style="background:${cu.avatarColor||'#6366f1'}">${cu.avatar||'?'}</div>
          <div class="comment-bubble">
            <div class="comment-author">${cu.name||'User'}</div>
            <div class="comment-text">${escHtml(c.content)}</div>
          </div>
        </div>`;
    }).join('');

    card.innerHTML = `
      <div class="post-header">
        <div class="post-avatar" style="background:${a.avatarColor||'#6366f1'}">${a.avatar||'?'}</div>
        <div class="post-author-info">
          <div class="post-author-name" onclick="Directory.openProfile('${post.authorId}')">${a.name||'Unknown'}</div>
          <div class="post-author-meta">${a.jobTitle||''} ${a.company ? '@ ' + a.company : ''}</div>
        </div>
        <span class="post-time">${timeAgo(post.createdAt)}</span>
        ${isOwner ? `<button class="btn btn-danger btn-sm" onclick="Feed.deletePost('${post.id}')"><i data-feather="trash-2"></i></button>` : ''}
      </div>
      <div class="post-content">${escHtml(post.content)}</div>
      ${post.tags && post.tags.length ? `<div class="post-tags">${post.tags.map(t=>`<span class="post-tag">#${t}</span>`).join('')}</div>` : ''}
      <div class="post-actions">
        <button class="post-action-btn ${post.isLiked?'liked':''}" onclick="Feed.toggleLike('${post.id}', this)">
          <i data-feather="${post.isLiked?'heart':'heart'}"></i>
          <span class="like-count">${post.likeCount}</span> Likes
        </button>
        <button class="post-action-btn" onclick="Feed.toggleComments('${post.id}')">
          <i data-feather="message-circle"></i>
          <span>${post.commentCount}</span> Comments
        </button>
      </div>
      <div class="post-comments-section" id="comments-${post.id}" style="display:none">
        <div class="comments-list" id="comments-list-${post.id}">${commentsHtml}</div>
        ${Auth.isLoggedIn() ? `
        <div class="comment-input-row">
          <input class="comment-input" id="comment-input-${post.id}" placeholder="Write a comment..." 
                 onkeydown="if(event.key==='Enter')Feed.submitComment('${post.id}')"/>
          <button class="btn btn-primary btn-sm" onclick="Feed.submitComment('${post.id}')">Post</button>
        </div>` : `<p style="font-size:0.8rem;color:var(--text-dim)"><a href="#" onclick="Auth.openModal('login');return false" style="color:var(--primary)">Login</a> to comment.</p>`}
      </div>
    `;
    return card;
  }

  // ── Escape HTML ────────────────────────────────────────────
  function escHtml(str) {
    return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // ── Load feed ──────────────────────────────────────────────
  async function load() {
    const container = document.getElementById('feed-posts');
    container.innerHTML = `<div class="loading-spinner"><div class="spinner"></div><p>Loading feed...</p></div>`;

    try {
      const data = await Api.posts.feed({ page: 1, limit: 20 });
      container.innerHTML = '';
      if (!data.posts.length) {
        container.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h3>No posts yet</h3><p>Be the first to share something!</p></div>`;
      } else {
        data.posts.forEach(p => container.appendChild(renderPost(p)));
      }
      feather.replace();
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Error loading feed</h3><p>${err.message}</p></div>`;
    }
  }

  // ── Toggle like ────────────────────────────────────────────
  async function toggleLike(postId, btn) {
    if (!Auth.isLoggedIn()) { Auth.openModal('login'); return; }
    try {
      const data = await Api.posts.like(postId);
      btn.querySelector('.like-count').textContent = data.likeCount;
      btn.classList.toggle('liked', data.liked);
      const icon = btn.querySelector('svg');
      if (data.liked) {
        icon.style.fill = 'var(--danger)';
      } else {
        icon.style.fill = 'none';
      }
    } catch (err) { showToast(err.message, 'error'); }
  }

  // ── Toggle comments ────────────────────────────────────────
  function toggleComments(postId) {
    const el = document.getElementById(`comments-${postId}`);
    const isOpen = el.style.display !== 'none';
    el.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) el.querySelector('.comment-input')?.focus();
  }

  // ── Submit comment ─────────────────────────────────────────
  async function submitComment(postId) {
    if (!Auth.isLoggedIn()) { Auth.openModal('login'); return; }
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input?.value.trim();
    if (!content) return;
    try {
      const data = await Api.posts.comment(postId, content);
      input.value = '';
      const list = document.getElementById(`comments-list-${postId}`);
      const c = data.comment;
      const cu = c.author || {};
      const div = document.createElement('div');
      div.className = 'comment';
      div.innerHTML = `
        <div class="comment-avatar" style="background:${cu.avatarColor||'#6366f1'}">${cu.avatar||'?'}</div>
        <div class="comment-bubble">
          <div class="comment-author">${cu.name||'You'}</div>
          <div class="comment-text">${escHtml(c.content)}</div>
        </div>`;
      list.appendChild(div);

      // Update count
      const postCard = document.getElementById(`post-${postId}`);
      const countEl = postCard.querySelector('.post-action-btn:nth-child(2) span');
      if (countEl) countEl.textContent = parseInt(countEl.textContent) + 1;
    } catch (err) { showToast(err.message, 'error'); }
  }

  // ── Create post ────────────────────────────────────────────
  async function submitPost() {
    if (!Auth.isLoggedIn()) { Auth.openModal('login'); return; }
    const content = document.getElementById('post-content').value.trim();
    if (!content) { showToast('Please write something first!', 'info'); return; }
    if (content.length > 500) { showToast('Post too long (max 500 chars).', 'error'); return; }

    const btn = document.getElementById('btn-submit-post');
    btn.disabled = true; btn.textContent = 'Posting...';

    try {
      const data = await Api.posts.create({ content });
      document.getElementById('post-content').value = '';
      document.getElementById('char-count').textContent = '0';
      const container = document.getElementById('feed-posts');
      const empty = container.querySelector('.empty-state');
      if (empty) empty.remove();
      const card = renderPost(data.post);
      container.prepend(card);
      feather.replace();
      showToast('Post published! 🎉', 'success');
    } catch (err) { showToast(err.message, 'error'); }
    finally { btn.disabled = false; btn.innerHTML = '<i data-feather="send"></i> Post'; feather.replace(); }
  }

  // ── Delete post ────────────────────────────────────────────
  async function deletePost(postId) {
    if (!confirm('Delete this post?')) return;
    try {
      await Api.posts.delete(postId);
      document.getElementById(`post-${postId}`)?.remove();
      showToast('Post deleted.', 'info');
    } catch (err) { showToast(err.message, 'error'); }
  }

  // ── Update create-post avatar ──────────────────────────────
  function updatePostAvatar() {
    const el = document.getElementById('post-avatar');
    if (!el) return;
    if (Auth.isLoggedIn()) {
      const u = Auth.getUser();
      el.textContent = u.avatar || u.name.slice(0,2).toUpperCase();
      el.style.background = u.avatarColor || 'var(--gradient)';
    } else {
      el.textContent = '?';
      el.style.background = 'var(--text-dim)';
    }
  }

  // ── Init ───────────────────────────────────────────────────
  function init() {
    document.getElementById('btn-submit-post').addEventListener('click', submitPost);
    document.getElementById('post-content').addEventListener('input', (e) => {
      document.getElementById('char-count').textContent = e.target.value.length;
    });
    document.addEventListener('auth:change', updatePostAvatar);
  }

  return { init, load, toggleLike, toggleComments, submitComment, deletePost };
})();

// Temp cache to resolve author info for comments
const db_users_cache = {};
