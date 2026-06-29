import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { formatDate } from '../utils/format';
import './MyPosts.css';

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getMyPosts({ limit: 50 });
      setPosts(result.posts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setDeletingId(post.id);
    try {
      await api.deletePost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="container my-posts">
      <div className="my-posts-header">
        <div>
          <p className="mono-label">Your published work</p>
          <h1 className="my-posts-title">My posts</h1>
        </div>
        <Link to="/new" className="btn btn-primary">
          Write a post
        </Link>
      </div>

      {error && <div className="banner-error">{error}</div>}

      {loading ? (
        <div className="my-posts-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 80, marginBottom: 14 }} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="home-empty">
          <p className="mono-label">No posts yet</p>
          <p>
            <Link to="/new">Write your first post</Link> to see it here.
          </p>
        </div>
      ) : (
        <div className="my-posts-list">
          {posts.map((post) => (
            <div key={post.id} className="my-posts-row fade-in" style={{ '--accent': post.cover_color }}>
              <Link to={`/posts/${post.id}`} className="my-posts-row-main">
                <h3>{post.title}</h3>
                <div className="mono-label">
                  {formatDate(post.created_at)} · {post.comment_count}{' '}
                  {post.comment_count === 1 ? 'comment' : 'comments'}
                </div>
              </Link>
              <div className="my-posts-row-actions">
                <Link to={`/posts/${post.id}/edit`} className="btn btn-ghost btn-sm">
                  Edit
                </Link>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(post)}
                  disabled={deletingId === post.id}
                >
                  {deletingId === post.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
