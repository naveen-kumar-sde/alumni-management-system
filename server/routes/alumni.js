const express = require('express');
const db = require('../data/db');

const router = express.Router();

// ─── Get All Alumni ────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { search, department, graduationYear, company, mentoring, page = 1, limit = 12 } = req.query;

  let alumni = db.users
    .filter(u => u.role === 'alumni')
    .map(({ password, ...u }) => u);

  if (search) {
    const q = search.toLowerCase();
    // Use || '' to safely handle null/undefined fields on newly registered users
    alumni = alumni.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.company || '').toLowerCase().includes(q) ||
      (u.jobTitle || '').toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q) ||
      (u.location || '').toLowerCase().includes(q) ||
      (u.skills && u.skills.some(s => s.toLowerCase().includes(q)))
    );
  }

  if (department) alumni = alumni.filter(u => u.department === department);
  if (company) alumni = alumni.filter(u => u.company.toLowerCase().includes(company.toLowerCase()));
  if (graduationYear) alumni = alumni.filter(u => u.graduationYear == graduationYear);
  if (mentoring === 'true') alumni = alumni.filter(u => u.isAvailableForMentoring);

  const total = alumni.length;
  const startIndex = (page - 1) * limit;
  const paginated = alumni.slice(startIndex, startIndex + parseInt(limit));

  res.json({
    success: true,
    alumni: paginated,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit)
  });
});

// ─── Get Departments List ──────────────────────────────────────────────────────
router.get('/departments', (req, res) => {
  const departments = [...new Set(db.users.map(u => u.department).filter(Boolean))];
  res.json({ success: true, departments });
});

// ─── Get Graduation Years ──────────────────────────────────────────────────────
router.get('/years', (req, res) => {
  const years = [...new Set(db.users.filter(u => u.role === 'alumni').map(u => u.graduationYear).filter(Boolean))].sort((a, b) => b - a);
  res.json({ success: true, years });
});

// ─── Get Stats ─────────────────────────────────────────────────────────────────
router.get('/stats', (req, res) => {
  const alumni = db.users.filter(u => u.role === 'alumni');
  const students = db.users.filter(u => u.role === 'student');
  const companies = [...new Set(alumni.map(u => u.company).filter(Boolean))];
  const mentors = alumni.filter(u => u.isAvailableForMentoring);

  res.json({
    success: true,
    stats: {
      totalAlumni: alumni.length,
      totalStudents: students.length,
      totalCompanies: companies.length,
      totalMentors: mentors.length,
      totalConnections: db.connections.filter(c => c.status === 'accepted').length
    }
  });
});

module.exports = router;
