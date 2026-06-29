import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import { formatDate } from '../utils/format';
import './Profile.css';

export default function UserProfile() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getUserProfile(username)
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div className="container profile-page">
        <div className="skeleton" style={{ height: 80, marginBottom: 28 }} />
        <div className="skeleton" style={{ height: 200 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container profile-page">
        <div className="banner-error">{error}</div>
      </div>
    );
  }

  const { user, posts } = data;

  return (
    <div className="container profile-page">
      <div className="profile-header">
        <Avatar username={user.username} color={user.avatar_color} />
        <div>
          <h1 className="profile-name">{user.username}</h1>
          <p className="mono-label">Joined {formatDate(user.created_at)}</p>
        </div>
      </div>

      {user.bio && <p className="profile-bio-display-text">{user.bio}</p>}

      <div className="profile-posts">
        <p className="mono-label">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'}
        </p>
        {posts.length === 0 ? (
          <p className="profile-no-posts">No posts published yet.</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
