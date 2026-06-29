import { initials } from '../utils/format';

export default function Avatar({ username, color = '#6366f1', size = 'md' }) {
  return (
    <div
      className={size === 'sm' ? 'avatar avatar-sm' : 'avatar'}
      style={{ backgroundColor: color }}
      title={username}
      aria-hidden="true"
    >
      {initials(username)}
    </div>
  );
}
