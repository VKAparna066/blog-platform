import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import CommentThread from '../components/CommentThread';
import CommentComposer from '../components/CommentComposer';
import { formatDate } from '../utils/format';
import './PostDetail.css';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getPost(id)
      .then(({ post, comments }) => {
        if (!active) return;
        setPost(post);
        setComments(comments);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDeletePost() {
    if (!window.confirm('Delete this post and all its comments? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.deletePost(post.id);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  function handleCommentAdded(comment) {
    setComments((prev) => [...prev, comment]);
  }

  function handleCommentUpdated(updated) {
    setComments((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }

  function handleCommentDeleted(commentId) {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  }

  if (loading) {
    return (
      <div className="container post-detail">
        <div className="skeleton" style={{ height: 32, width: '70%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 32 }} />
        <div className="skeleton" style={{ height: 200, width: '100%' }} />
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="container post-detail">
        <div className="banner-error">{error}</div>
        <Link to="/" className="btn btn-ghost btn-sm">
          ← Back to all posts
        </Link>
      </div>
    );
  }

  const isOwner = user && post && user.id === post.author_id;

  return (
    <div className="container post-detail fade-in">
      <Link to="/" className="post-detail-back">
        ← All posts
      </Link>

      <div className="post-detail-accent" style={{ backgroundColor: post.cover_color }} />

      <h1 className="post-detail-title">{post.title}</h1>

      <div className="post-detail-meta">
        <Link to={`/users/${post.author_username}`} className="post-detail-author">
          <Avatar username={post.author_username} color={post.author_avatar_color} />
          <div>
            <div className="post-detail-author-name">{post.author_username}</div>
            <div className="mono-label">
              {formatDate(post.created_at)}
              {post.updated_at !== post.created_at && ' · edited'}
            </div>
          </div>
        </Link>

        {isOwner && (
          <div className="post-detail-owner-actions">
            <Link to={`/posts/${post.id}/edit`} className="btn btn-ghost btn-sm">
              Edit
            </Link>
            <button className="btn btn-danger btn-sm" onClick={handleDeletePost} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {error && <div className="banner-error">{error}</div>}

      <div className="post-detail-content">
        {post.content.split('\n\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      <hr className="post-detail-divider" />

      <h2 className="post-detail-comments-heading">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h2>

      <CommentComposer postId={post.id} onAdded={handleCommentAdded} />

      <CommentThread comments={comments} onUpdated={handleCommentUpdated} onDeleted={handleCommentDeleted} />
    </div>
  );
}
