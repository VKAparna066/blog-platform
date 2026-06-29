import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { formatDate } from '../utils/format';
import './PostCard.css';

export default function PostCard({ post }) {
  return (
    <article className="post-card fade-in" style={{ '--accent': post.cover_color }}>
      <Link to={`/posts/${post.id}`} className="post-card-link">
        <h2 className="post-card-title">{post.title}</h2>
        <p className="post-card-excerpt">{post.excerpt}</p>
      </Link>

      <div className="post-card-meta">
        <Link to={`/users/${post.author_username}`} className="post-card-author" onClick={(e) => e.stopPropagation()}>
          <Avatar username={post.author_username} color={post.author_avatar_color} size="sm" />
          <span className="post-card-author-name">{post.author_username}</span>
        </Link>
        <span className="mono-label post-card-dot">·</span>
        <span className="mono-label">{formatDate(post.created_at)}</span>
        <span className="mono-label post-card-dot">·</span>
        <span className="mono-label">
          {post.comment_count} {post.comment_count === 1 ? 'comment' : 'comments'}
        </span>
      </div>
    </article>
  );
}
