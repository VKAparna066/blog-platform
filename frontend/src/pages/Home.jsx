import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import PostCard from '../components/PostCard';
import './Home.css';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const debounceRef = useRef(null);

  const loadPosts = useCallback(async (searchTerm, pageNum) => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getPosts({ search: searchTerm, page: pageNum, limit: 8 });
      setPosts(result.posts);
      setTotalPages(result.totalPages || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(search, page);
  }, [page, loadPosts]);

  function handleSearchChange(e) {
    const value = e.target.value;
    setSearch(value);
    setPage(1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      loadPosts(value, 1);
    }, 350);
  }

  return (
    <div className="container home">
      <section className="home-hero fade-in">
        <p className="mono-label">A place for writing things down</p>
        <h1 className="home-title">
          Notes, essays &amp; <em>marginalia</em> from people figuring things out in public.
        </h1>
      </section>

      <div className="home-search">
        <input
          type="search"
          placeholder="Search posts by title or content…"
          value={search}
          onChange={handleSearchChange}
          aria-label="Search posts"
        />
      </div>

      {error && <div className="banner-error">{error}</div>}

      {loading ? (
        <div className="home-skeletons">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton home-skeleton-card" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="home-empty">
          <p className="mono-label">Nothing here yet</p>
          <p>
            {search
              ? `No posts match "${search}". Try a different search.`
              : 'Be the first to write something.'}
          </p>
        </div>
      ) : (
        <div className="home-feed">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <div className="home-pagination">
          <button
            className="btn btn-ghost btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Newer
          </button>
          <span className="mono-label">
            Page {page} of {totalPages}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Older →
          </button>
        </div>
      )}
    </div>
  );
}
