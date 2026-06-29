const express = require('express');
const { body, validationResult } = require('express-validator');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { authRequired, authOptional } = require('../middleware/auth');

const router = express.Router();

function checkValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return false;
  }
  return true;
}

// GET /api/posts?search=&page=&limit=
router.get('/', authOptional, (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 9 } = req.query;
    const result = Post.findAll({ search, page: Number(page), limit: Number(limit) });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/mine
router.get('/mine', authRequired, (req, res, next) => {
  try {
    const { page = 1, limit = 9 } = req.query;
    const result = Post.findByAuthor(req.user.id, { page: Number(page), limit: Number(limit) });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id
router.get('/:id', authOptional, (req, res, next) => {
  try {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    const comments = Comment.findByPost(post.id);
    res.json({ post, comments });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts
router.post(
  '/',
  authRequired,
  [
    body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters')
  ],
  (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const { title, content } = req.body;
      const post = Post.create({ title, content, author_id: req.user.id });
      res.status(201).json({ post });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/posts/:id
router.put(
  '/:id',
  authRequired,
  [
    body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
    body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters')
  ],
  (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const existing = Post.findById(req.params.id);
      if (!existing) return res.status(404).json({ message: 'Post not found.' });
      if (existing.author_id !== req.user.id) {
        return res.status(403).json({ message: 'You can only edit your own posts.' });
      }
      const updated = Post.update(req.params.id, req.body);
      res.json({ post: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/posts/:id
router.delete('/:id', authRequired, (req, res, next) => {
  try {
    const existing = Post.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Post not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }
    Post.delete(req.params.id);
    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// ---- Comments nested under a post ----

// POST /api/posts/:id/comments
router.post(
  '/:id/comments',
  authRequired,
  [body('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment cannot be empty')],
  (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const post = Post.findById(req.params.id);
      if (!post) return res.status(404).json({ message: 'Post not found.' });
      const comment = Comment.create({
        content: req.body.content,
        post_id: post.id,
        author_id: req.user.id
      });
      res.status(201).json({ comment });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
