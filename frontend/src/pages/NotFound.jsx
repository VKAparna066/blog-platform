import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center', flex: 1 }}>
      <p className="mono-label" style={{ marginBottom: 12 }}>
        404
      </p>
      <h1 style={{ fontSize: 32, marginBottom: 16 }}>Page not found</h1>
      <p style={{ color: 'var(--color-ink-soft)', marginBottom: 24 }}>
        The page you're looking for doesn't exist or was moved.
      </p>
      <Link to="/" className="btn btn-primary">
        Back home
      </Link>
    </div>
  );
}
