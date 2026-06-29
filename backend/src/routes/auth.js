const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

router.post(
  '/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be 3-30 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only contain letters, numbers, and underscores'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { username, email, password } = req.body;

      if (User.findByEmail(email)) {
        return res.status(409).json({ message: 'An account with that email already exists.' });
      }
      if (User.findByUsername(username)) {
        return res.status(409).json({ message: 'That username is already taken.' });
      }

      const user = User.create({ username, email, password });
      const token = signToken(user);
      res.status(201).json({ user: sanitizeUser(user), token });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').trim().notEmpty().withMessage('Email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { email, password } = req.body;
      const user = User.findByEmail(email);
      if (!user || !User.comparePassword(password, user.password)) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = signToken(user);
      res.json({ user: sanitizeUser(user), token });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/me', authRequired, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.put(
  '/me',
  authRequired,
  [body('bio').optional().isLength({ max: 280 }).withMessage('Bio must be under 280 characters')],
  (req, res, next) => {
    try {
      const updated = User.updateProfile(req.user.id, { bio: req.body.bio ?? req.user.bio });
      res.json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
