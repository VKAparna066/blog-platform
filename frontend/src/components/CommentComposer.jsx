import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import Avatar from './Avatar';
import './CommentComposer.css';

export default function CommentComposer({ postId, onAdded }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="comment-composer-login">
        <p>
          <Link to="/login">Log in</Link> to join the conversation.
        </p>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim()) {
      setError('Comment cannot be empty.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { comment } = await api.createComment(postId, { content });
      onAdded(comment);
      setContent('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="comment-composer" onSubmit={handleSubmit}>
      <Avatar username={user.username} color={user.avatar_color} size="sm" />
      <div className="comment-composer-input">
        {error && <div className="banner-error comment-error">{error}</div>}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add to the conversation…"
          rows={3}
          maxLength={2000}
        />
        <div className="comment-composer-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </div>
      </div>
    </form>
  );
}
