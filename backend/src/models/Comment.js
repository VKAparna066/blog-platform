const db = require('../config/db');

const commentSelect = `
  SELECT
    comments.id, comments.content, comments.post_id, comments.author_id,
    comments.created_at, comments.updated_at,
    users.username AS author_username, users.avatar_color AS author_avatar_color
  FROM comments
  JOIN users ON users.id = comments.author_id
`;

const Comment = {
  create({ content, post_id, author_id }) {
    const stmt = db.prepare(
      `INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)`
    );
    const info = stmt.run(content, post_id, author_id);
    return Comment.findById(info.lastInsertRowid);
  },

  findById(id) {
    return db.prepare(`${commentSelect} WHERE comments.id = ?`).get(id);
  },

  findByPost(postId) {
    return db.prepare(`${commentSelect} WHERE comments.post_id = ? ORDER BY comments.created_at ASC`).all(postId);
  },

  update(id, { content }) {
    db.prepare(`UPDATE comments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(content, id);
    return Comment.findById(id);
  },

  delete(id) {
    return db.prepare(`DELETE FROM comments WHERE id = ?`).run(id);
  }
};

module.exports = Comment;
