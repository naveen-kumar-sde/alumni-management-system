const express = require('express');
const db = require('../data/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// ─── Get Current User Profile ──────────────────────────────────────────────────
router.get('/me', authenticateToken, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, user: userWithoutPassword });
});

// ─── Get User by ID ────────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, user: userWithoutPassword });
});

// ─── Update Profile ────────────────────────────────────────────────────────────
router.put('/me', authenticateToken, (req, res) => {
  const userIndex = db.users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ success: false, message: 'User not found.' });

  const allowedFields = ['name', 'department', 'graduationYear', 'company', 'jobTitle', 'location', 'bio', 'skills', 'linkedin', 'github', 'isAvailableForMentoring'];
  
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      db.users[userIndex][field] = req.body[field];
    }
  });

  const { password: _, ...userWithoutPassword } = db.users[userIndex];
  res.json({ success: true, message: 'Profile updated successfully!', user: userWithoutPassword });
});

// ─── Search Users ──────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { search, role, department, graduationYear } = req.query;
  let users = db.users.map(({ password, ...u }) => u);

  if (search) {
    const q = search.toLowerCase();
    users = users.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.company || '').toLowerCase().includes(q) ||
      (u.jobTitle || '').toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q) ||
      (u.skills && u.skills.some(s => s.toLowerCase().includes(q)))
    );
  }

  if (role) users = users.filter(u => u.role === role);
  if (department) users = users.filter(u => u.department === department);
  if (graduationYear) users = users.filter(u => u.graduationYear == graduationYear);

  res.json({ success: true, users, total: users.length });
});

module.exports = router;
