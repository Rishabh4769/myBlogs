import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import PostSection from '../components/postSection';

const API_URL = process.env.REACT_APP_API_URL || '';
const CATEGORIES = ['All', 'Cyber Security', 'Cyber Crime', 'Coding', 'General'];

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'All') return posts;
    return posts.filter((p) => (p.category || 'General') === activeCategory);
  }, [activeCategory, posts]);

  const rankedCategories = useMemo(() => {
    const scores = {};
    posts.forEach((p) => {
      const cat = p.category || 'General';
      scores[cat] = (scores[cat] || 0) + (p.views || 0);
    });
    return [...CATEGORIES].sort((a, b) => {
      if (a === 'All') return -1;
      if (b === 'All') return 1;
      return (scores[b] || 0) - (scores[a] || 0);
    });
  }, [posts]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/blogs`, { timeout: 8000 });
        setPosts(Array.isArray(response.data) ? response.data : []);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to fetch posts. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const countFor = (cat) =>
    cat === 'All'
      ? posts.length
      : posts.filter((p) => (p.category || 'General') === cat).length;

  return (
    <section className="posts-page">
      {/* ── Page heading ─────────────────────────────────────────────────── */}
      <div className="page-heading">
        <span className="section-label">Latest writing</span>
        <h1>All Posts</h1>
        <p>Browse the full collection — filter by topic below.</p>
      </div>

      {/* ── Category filter ───────────────────────────────────────────────── */}
      <div className="category-filter" role="group" aria-label="Filter posts by category">
        {rankedCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-btn${activeCategory === cat ? ' filter-btn--active' : ''}`}
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
          >
            {cat}
            <span className="filter-count">{countFor(cat)}</span>
          </button>
        ))}
      </div>

      {/* ── States ───────────────────────────────────────────────────────── */}
      {isLoading && (
        <div className="posts-loading" aria-live="polite">
          {[1, 2, 3].map((n) => (
            <div key={n} className="post-skeleton" aria-hidden="true" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <p className="status-message status-message--error" role="alert">{error}</p>
      )}

      {!isLoading && !error && filteredPosts.length === 0 && (
        <p className="status-message">No posts found in this category yet.</p>
      )}

      {/* ── Posts grid ───────────────────────────────────────────────────── */}
      {!isLoading && !error && filteredPosts.length > 0 && (
        <div className="posts-grid">
          {filteredPosts.map((post) => (
            <PostSection
              key={post._id || post.id}
              post={post}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => (p._id || p.id) !== id))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
