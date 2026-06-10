const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../data/db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// ─── Get All Posts (Feed) ──────────────────────────────────────────────────────
router.get('/', optionalAuth, (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const posts = db.posts
    .map(post => {
      const author = db.users.find(u => u.id === post.authorId);
      const { password: _, ...authorData } = author || {};
      return {
        ...post,
        author: authorData,
        likeCount: post.likes.length,
        commentCount: post.comments.length,
        isLiked: req.user ? post.likes.includes(req.user.id) : false
      };
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = posts.length;
  const startIndex = (page - 1) * limit;
  const paginated = posts.slice(startIndex, startIndex + parseInt(limit));

  res.json({ success: true, posts: paginated, total, page: parseInt(page), pages: Math.ceil(total / limit) });
});

// ─── Create Post ───────────────────────────────────────────────────────────────
router.post('/', authenticateToken, (req, res) => {
  const { content, tags } = req.body;

  if (!content || content.trim().length === 0) {
    return res.status(400).json({ success: false, message: 'Post content is required.' });
  }

  const post = {
    id: uuidv4(),
    authorId: req.user.id,
    content: content.trim(),
    likes: [],
    comments: [],
    tags: tags || [],
    createdAt: new Date().toISOString()
  };

  db.posts.unshift(post);

  const author = db.users.find(u => u.id === req.user.id);
  const { password: _, ...authorData } = author || {};

  res.status(201).json({
    success: true,
    message: 'Post created!',
    post: { ...post, author: authorData, likeCount: 0, commentCount: 0, isLiked: false }
  });
});

// ─── Like / Unlike Post ────────────────────────────────────────────────────────
router.post('/:id/like', authenticateToken, (req, res) => {
  const postIndex = db.posts.findIndex(p => p.id === req.params.id);
  if (postIndex === -1) return res.status(404).json({ success: false, message: 'Post not found.' });

  const post = db.posts[postIndex];
  const userId = req.user.id;
  const isLiked = post.likes.includes(userId);

  if (isLiked) {
    db.posts[postIndex].likes = post.likes.filter(id => id !== userId);
  } else {
    db.posts[postIndex].likes.push(userId);
  }

  res.json({
    success: true,
    message: isLiked ? 'Post unliked.' : 'Post liked!',
    liked: !isLiked,
    likeCount: db.posts[postIndex].likes.length
  });
});

// ─── Comment on Post ───────────────────────────────────────────────────────────
router.post('/:id/comment', authenticateToken, (req, res) => {
  const { content } = req.body;
  const postIndex = db.posts.findIndex(p => p.id === req.params.id);

  if (postIndex === -1) return res.status(404).json({ success: false, message: 'Post not found.' });
  if (!content) return res.status(400).json({ success: false, message: 'Comment content required.' });

  const comment = {
    id: uuidv4(),
    authorId: req.user.id,
    content: content.trim(),
    createdAt: new Date().toISOString()
  };

  db.posts[postIndex].comments.push(comment);

  const author = db.users.find(u => u.id === req.user.id);
  const { password: _, ...authorData } = author || {};

  res.status(201).json({
    success: true,
    message: 'Comment added!',
    comment: { ...comment, author: authorData }
  });
});

// ─── Delete Post ───────────────────────────────────────────────────────────────
router.delete('/:id', authenticateToken, (req, res) => {
  const postIndex = db.posts.findIndex(p => p.id === req.params.id);
  if (postIndex === -1) return res.status(404).json({ success: false, message: 'Post not found.' });

  if (db.posts[postIndex].authorId !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
  }

  db.posts.splice(postIndex, 1);
  res.json({ success: true, message: 'Post deleted.' });
});

module.exports = router;
