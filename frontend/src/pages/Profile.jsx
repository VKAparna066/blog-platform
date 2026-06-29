import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import Avatar from '../components/Avatar';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [bio, setBio] = useState(user?.bio || '');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return null;

  async function handleSave() {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { user: updated } = await api.updateProfile({ bio });
      updateUser(updated);
      setSuccess('Profile updated.');
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container profile-page">
      <div className="profile-header">
        <Avatar username={user.username} color={user.avatar_color} />
        <div>
          <h1 className="profile-name">{user.username}</h1>
          <p className="mono-label">{user.email}</p>
        </div>
      </div>

      {success && <div className="banner-success">{success}</div>}
      {error && <div className="banner-error">{error}</div>}

      <div className="profile-bio-section">
        <label className="mono-label" htmlFor="bio">
          Bio
        </label>
        {editing ? (
          <>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={280}
              placeholder="Tell people a little about yourself…"
            />
            <div className="profile-bio-actions">
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditing(false);
                  setBio(user.bio || '');
                }}
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="profile-bio-display">
            <p>{user.bio || 'No bio yet.'}</p>
            <button className="comment-action-link" onClick={() => setEditing(true)}>
              Edit bio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
