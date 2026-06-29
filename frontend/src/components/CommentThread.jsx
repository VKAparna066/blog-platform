import { useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { formatDate } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import './CommentThread.css';

function CommentItem({ comment, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const isOwner = user && user.id === comment.author_id;

  async function handleSave() {
    if (!content.trim()) {
      setError('Comment cannot be empty.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { comment: updated } = await api.updateComment(comment.id, { content });
      onUpdated(updated);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this comment? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.deleteComment(comment.id);
      onDeleted(comment.id);
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="comment-item">
      <Link to={`/users/${comment.author_username}`}>
        <Avatar username={comment.author_username} color={comment.author_avatar_color} size="sm" />
      </Link>
      <div className="comment-body">
        <div className="comment-meta">
          <Link to={`/users/${comment.author_username}`} className="comment-author">
            {comment.author_username}
          </Link>
          <span className="mono-label">{formatDate(comment.created_at)}</span>
          {comment.updated_at !== comment.created_at && (
            <span className="mono-label comment-edited">(edited)</span>
          )}
        </div>

        {error && <div className="banner-error comment-error">{error}</div>}

        {editing ? (
          <div className="comment-edit">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={2000}
              autoFocus
            />
            <div className="comment-edit-actions">
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditing(false);
                  setContent(comment.content);
                  setError('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="comment-text">{comment.content}</p>
        )}

        {isOwner && !editing && (
          <div className="comment-owner-actions">
            <button className="comment-action-link" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="comment-action-link comment-action-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentThread({ comments, onUpdated, onDeleted }) {
  if (comments.length === 0) {
    return (
      <div className="comment-empty">
        <p className="mono-label">No comments yet</p>
        <p>Be the first to share your thoughts.</p>
      </div>
    );
  }

  return (
    <div className="comment-thread">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} onUpdated={onUpdated} onDeleted={onDeleted} />
      ))}
    </div>
  );
}
