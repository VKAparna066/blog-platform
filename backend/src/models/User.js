const db = require('../config/db');
const bcrypt = require('bcryptjs');

const AVATAR_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'];

function randomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

const User = {
  create({ username, email, password, bio = '' }) {
    const hashed = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(
      `INSERT INTO users (username, email, password, bio, avatar_color) VALUES (?, ?, ?, ?, ?)`
    );
    const info = stmt.run(username, email, hashed, bio, randomColor());
    return User.findById(info.lastInsertRowid);
  },

  findById(id) {
    return db.prepare(`SELECT id, username, email, bio, avatar_color, created_at FROM users WHERE id = ?`).get(id);
  },

  findByEmail(email) {
    return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
  },

  findByUsername(username) {
    return db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
  },

  findPublicByUsername(username) {
    return db
      .prepare(`SELECT id, username, bio, avatar_color, created_at FROM users WHERE username = ?`)
      .get(username);
  },

  comparePassword(plain, hashed) {
    return bcrypt.compareSync(plain, hashed);
  },

  updateProfile(id, { bio }) {
    db.prepare(`UPDATE users SET bio = ? WHERE id = ?`).run(bio, id);
    return User.findById(id);
  }
};

module.exports = User;
