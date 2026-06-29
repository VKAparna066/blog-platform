const db = require('../config/db');

const COVER_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'];

function randomColor() {
  return COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)];
}

function makeExcerpt(content) {
  const plain = content.replace(/\s+/g, ' ').trim();
  return plain.length > 160 ? plain.slice(0, 160) + '…' : plain;
}

const postSelect = `
  SELECT
    posts.id, posts.title, posts.content, posts.excerpt, posts.cover_color,
    posts.author_id, posts.created_at, posts.updated_at,
    users.username AS author_username, users.avatar_color AS author_avatar_color,
    (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) AS comment_count
  FROM posts
  JOIN users ON users.id = posts.author_id
`;

const Post = {
  create({ title, content, author_id }) {
    const stmt = db.prepare(
      `INSERT INTO posts (title, content, excerpt, cover_color, author_id) VALUES (?, ?, ?, ?, ?)`
    );
    const info = stmt.run(title, content, makeExcerpt(content), randomColor(), author_id);
    return Post.findById(info.lastInsertRowid);
  },

  findAll({ search = '', page = 1, limit = 9 } = {}) {
    const offset = (page - 1) * limit;
    let where = '';
    const params = [];
    if (search) {
      where = 'WHERE posts.title LIKE ? OR posts.content LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }
    const rows = db
      .prepare(`${postSelect} ${where} ORDER BY posts.created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset);

    const countRow = db
      .prepare(`SELECT COUNT(*) as total FROM posts ${where}`)
      .get(...params);

    return { posts: rows, total: countRow.total, page, limit, totalPages: Math.ceil(countRow.total / limit) };
  },

  findByAuthor(authorId, { page = 1, limit = 9 } = {}) {
    const offset = (page - 1) * limit;
    const rows = db
      .prepare(`${postSelect} WHERE posts.author_id = ? ORDER BY posts.created_at DESC LIMIT ? OFFSET ?`)
      .all(authorId, limit, offset);
    const countRow = db.prepare(`SELECT COUNT(*) as total FROM posts WHERE author_id = ?`).get(authorId);
    return { posts: rows, total: countRow.total, page, limit, totalPages: Math.ceil(countRow.total / limit) };
  },

  findById(id) {
    return db.prepare(`${postSelect} WHERE posts.id = ?`).get(id);
  },

  update(id, { title, content }) {
    db.prepare(
      `UPDATE posts SET title = ?, content = ?, excerpt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).run(title, content, makeExcerpt(content), id);
    return Post.findById(id);
  },

  delete(id) {
    return db.prepare(`DELETE FROM posts WHERE id = ?`).run(id);
  }
};

module.exports = Post;
