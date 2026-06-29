const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');

const router = express.Router();

// GET /api/users/:username
router.get('/:username', (req, res, next) => {
  try {
    const user = User.findPublicByUsername(req.params.username);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { page = 1, limit = 9 } = req.query;
    const result = Post.findByAuthor(user.id, { page: Number(page), limit: Number(limit) });

    res.json({ user, ...result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
