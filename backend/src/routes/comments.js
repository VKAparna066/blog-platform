const express = require('express');
const { body, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// PUT /api/comments/:id
router.put(
  '/:id',
  authRequired,
  [body('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment cannot be empty')],
  (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }
      const existing = Comment.findById(req.params.id);
      if (!existing) return res.status(404).json({ message: 'Comment not found.' });
      if (existing.author_id !== req.user.id) {
        return res.status(403).json({ message: 'You can only edit your own comments.' });
      }
      const updated = Comment.update(req.params.id, { content: req.body.content });
      res.json({ comment: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/comments/:id
router.delete('/:id', authRequired, (req, res, next) => {
  try {
    const existing = Comment.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Comment not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }
    Comment.delete(req.params.id);
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
