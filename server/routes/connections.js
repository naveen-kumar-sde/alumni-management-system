const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// ─── Send Connection Request ───────────────────────────────────────────────────
router.post('/request', authenticateToken, (req, res) => {
  const { toId } = req.body;
  const fromId = req.user.id;

  if (fromId === toId) {
    return res.status(400).json({ success: false, message: 'Cannot connect with yourself.' });
  }

  const toUser = db.users.find(u => u.id === toId);
  if (!toUser) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const existingConn = db.connections.find(
    c => (c.fromId === fromId && c.toId === toId) || (c.fromId === toId && c.toId === fromId)
  );

  if (existingConn) {
    return res.status(409).json({ success: false, message: `Connection already ${existingConn.status}.` });
  }

  const connection = {
    id: uuidv4(),
    fromId,
    toId,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  db.connections.push(connection);
  res.status(201).json({ success: true, message: 'Connection request sent!', connection });
});

// ─── Accept/Reject Connection ──────────────────────────────────────────────────
router.put('/:id', authenticateToken, (req, res) => {
  const { status } = req.body; // 'accepted' | 'rejected'
  const connIndex = db.connections.findIndex(c => c.id === req.params.id);

  if (connIndex === -1) {
    return res.status(404).json({ success: false, message: 'Connection not found.' });
  }

  const conn = db.connections[connIndex];
  if (conn.toId !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this connection.' });
  }

  db.connections[connIndex].status = status;
  db.connections[connIndex].updatedAt = new Date().toISOString();

  res.json({ success: true, message: `Connection ${status}!`, connection: db.connections[connIndex] });
});

// ─── Get My Connections ────────────────────────────────────────────────────────
router.get('/me', authenticateToken, (req, res) => {
  const userId = req.user.id;

  const myConnections = db.connections
    .filter(c => (c.fromId === userId || c.toId === userId))
    .map(c => {
      const otherId = c.fromId === userId ? c.toId : c.fromId;
      const otherUser = db.users.find(u => u.id === otherId);
      const { password: _, ...other } = otherUser || {};
      return { ...c, user: other, direction: c.fromId === userId ? 'sent' : 'received' };
    });

  res.json({ success: true, connections: myConnections });
});

// ─── Get Connection Status ─────────────────────────────────────────────────────
router.get('/status/:userId', authenticateToken, (req, res) => {
  const myId = req.user.id;
  const otherId = req.params.userId;

  const conn = db.connections.find(
    c => (c.fromId === myId && c.toId === otherId) || (c.fromId === otherId && c.toId === myId)
  );

  res.json({ success: true, status: conn ? conn.status : 'none', connection: conn || null });
});

module.exports = router;
