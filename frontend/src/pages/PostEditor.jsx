import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import './PostEditor.css';

export default function PostEditor({ mode }) {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== 'edit') return;
    let active = true;
    api
      .getPost(id)
      .then(({ post }) => {
        if (!active) return;
        if (user && post.author_id !== user.id) {
          setError('You can only edit your own posts.');
          return;
        }
        setTitle(post.title);
        setContent(post.content);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, mode, user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (content.trim().length < 10) {
      setError('Post content must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'edit') {
        const { post } = await api.updatePost(id, { title, content });
        navigate(`/posts/${post.id}`);
      } else {
        const { post } = await api.createPost({ title, content });
        navigate(`/posts/${post.id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container post-editor">
        <div className="skeleton" style={{ height: 40, marginBottom: 20 }} />
        <div className="skeleton" style={{ height: 300 }} />
      </div>
    );
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="container post-editor fade-in">
      <p className="mono-label">{mode === 'edit' ? 'Editing post' : 'New post'}</p>
      <h1 className="post-editor-title">{mode === 'edit' ? 'Edit your post' : 'Write something'}</h1>

      {error && <div className="banner-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your post a title…"
            maxLength={200}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your post here. Separate paragraphs with a blank line."
            rows={16}
            required
          />
          <span className="post-editor-wordcount mono-label">{wordCount} words</span>
        </div>

        <div className="post-editor-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Publish post'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
