/* ═══════════════════════════════════════════════════════════
   profile.js – User Profile module
   ═══════════════════════════════════════════════════════════ */

const Profile = (() => {
  // ── Load & render profile ──────────────────────────────────
  async function load() {
    if (!Auth.isLoggedIn()) {
      App.navigate('home');
      Auth.openModal('login');
      return;
    }
    const user = Auth.getUser();
    render(user);

    // Refresh from server
    try {
      const data = await Api.users.me();
      Auth.setUser(data.user, Auth.getToken());
      render(data.user);
    } catch {}
  }

  function render(u) {
    // Avatar
    const avatarEl = document.getElementById('profile-avatar-lg');
    avatarEl.textContent = u.avatar || u.name.slice(0,2).toUpperCase();
    avatarEl.style.background = u.avatarColor || 'var(--gradient)';

    // Basic info
    document.getElementById('profile-name').textContent = u.name;
    document.getElementById('profile-title').textContent = `${u.jobTitle || ''} ${u.company ? '@ ' + u.company : ''}`;
    document.getElementById('profile-location').textContent = u.location ? `📍 ${u.location}` : '';

    // Bio
    document.getElementById('profile-bio').textContent = u.bio || 'No bio added yet. Edit your profile to add one.';

    // Skills
    const skillsEl = document.getElementById('profile-skills');
    if (u.skills && u.skills.length) {
      skillsEl.innerHTML = u.skills.map(s => `<span class="skill-tag">${s}</span>`).join('');
    } else {
      skillsEl.innerHTML = '<p style="color:var(--text-dim);font-size:0.875rem">No skills added.</p>';
    }

    // Details
    const details = [
      { icon: 'book', label: 'Department', value: u.department },
      { icon: 'calendar', label: 'Graduation Year', value: u.graduationYear ? `Class of ${u.graduationYear}` : null },
      { icon: 'briefcase', label: 'Role', value: u.role?.charAt(0).toUpperCase() + u.role?.slice(1) },
      { icon: 'user', label: 'Mentoring', value: u.isAvailableForMentoring ? 'Available for Mentoring ✓' : 'Not available for mentoring' },
    ].filter(d => d.value);

    document.getElementById('profile-details-list').innerHTML = details.map(d => `
      <li class="profile-detail-item">
        <i data-feather="${d.icon}"></i>
        <div><span>${d.label}</span><br/><strong>${d.value}</strong></div>
      </li>`).join('');

    // Links
    const linksEl = document.getElementById('profile-links');
    const links = [];
    if (u.linkedin) links.push(`<a href="${u.linkedin}" target="_blank" rel="noopener" class="profile-link-btn"><i data-feather="linkedin"></i> LinkedIn Profile</a>`);
    if (u.github)   links.push(`<a href="${u.github}" target="_blank" rel="noopener" class="profile-link-btn"><i data-feather="github"></i> GitHub Profile</a>`);

    if (links.length) {
      linksEl.innerHTML = links.join('');
      document.getElementById('profile-links-section').style.display = '';
    } else {
      document.getElementById('profile-links-section').style.display = 'none';
    }

    feather.replace();
  }

  // ── Open edit modal ────────────────────────────────────────
  function openEditModal() {
    if (!Auth.isLoggedIn()) return;
    const u = Auth.getUser();
    document.getElementById('edit-name').value      = u.name || '';
    document.getElementById('edit-jobtitle').value  = u.jobTitle || '';
    document.getElementById('edit-company').value   = u.company || '';
    document.getElementById('edit-location').value  = u.location || '';
    document.getElementById('edit-bio').value       = u.bio || '';
    document.getElementById('edit-dept').value      = u.department || '';
    document.getElementById('edit-year').value      = u.graduationYear || '';
    document.getElementById('edit-skills').value    = (u.skills || []).join(', ');
    document.getElementById('edit-linkedin').value  = u.linkedin || '';
    document.getElementById('edit-github').value    = u.github || '';
    document.getElementById('edit-mentoring').checked = u.isAvailableForMentoring || false;

    document.getElementById('edit-profile-modal').classList.add('open');
  }

  // ── Save profile ───────────────────────────────────────────
  async function saveProfile(e) {
    e.preventDefault();
    const skillsRaw = document.getElementById('edit-skills').value;
    const skills = skillsRaw.split(',').map(s => s.trim()).filter(Boolean);

    const payload = {
      name:                 document.getElementById('edit-name').value.trim(),
      jobTitle:             document.getElementById('edit-jobtitle').value.trim(),
      company:              document.getElementById('edit-company').value.trim(),
      location:             document.getElementById('edit-location').value.trim(),
      bio:                  document.getElementById('edit-bio').value.trim(),
      department:           document.getElementById('edit-dept').value.trim(),
      graduationYear:       document.getElementById('edit-year').value || null,
      skills,
      linkedin:             document.getElementById('edit-linkedin').value.trim(),
      github:               document.getElementById('edit-github').value.trim(),
      isAvailableForMentoring: document.getElementById('edit-mentoring').checked,
    };

    try {
      const data = await Api.users.update(payload);
      Auth.setUser(data.user, Auth.getToken());
      render(data.user);
      document.getElementById('edit-profile-modal').classList.remove('open');
      showToast('Profile updated! ✨', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ── Init ───────────────────────────────────────────────────
  function init() {
    document.getElementById('btn-edit-profile').addEventListener('click', openEditModal);
    document.getElementById('btn-close-edit').addEventListener('click', () => {
      document.getElementById('edit-profile-modal').classList.remove('open');
    });
    document.getElementById('btn-cancel-edit').addEventListener('click', () => {
      document.getElementById('edit-profile-modal').classList.remove('open');
    });
    document.getElementById('edit-profile-form').addEventListener('submit', saveProfile);
    document.getElementById('edit-profile-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });
    document.addEventListener('auth:change', ({ detail }) => {
      if (detail.user) render(detail.user);
    });
  }

  return { init, load, render };
})();
