import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SocialLinks from '../components/SocialLinks';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || '';
const RECENT_VIEWS_KEY = 'myblogs_recent_views';
const VIEW_DEBOUNCE_MS = 3000;

const PILL_MAP = {
    'Cyber Security': 'pill--cyan',
    'Cyber Crime':    'pill--red',
    'Coding':         'pill--purple',
    'General':        'pill--gray',
};

const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Recently';

export default function PostDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAdmin, isLoggedIn, user, getToken } = useAuth();

    const [post, setPost] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [contactStatus, setContactStatus] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Can the current user manage this post?
    const canManage = isAdmin || (isLoggedIn && post?.authorId && post.authorId === user?.id);

    const handleContactSubmit = (e) => {
        e.preventDefault();
        setContactStatus('Thanks — your message has been noted.');
        e.currentTarget.reset();
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`${API_URL}/api/blogs/${id}`, {
                headers: { Authorization: `Bearer ${getToken()}` },
                timeout: 8000,
            });
            navigate('/posts', { replace: true });
        } catch (err) {
            alert(err.response?.data?.message || 'Delete failed.');
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const markView = async () => {
            const now = Date.now();
            const recentViews = JSON.parse(sessionStorage.getItem(RECENT_VIEWS_KEY) || '{}');
            if (now - (recentViews[id] || 0) < VIEW_DEBOUNCE_MS) return;
            sessionStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify({ ...recentViews, [id]: now }));
            try {
                const res = await axios.post(`${API_URL}/api/blogs/${id}/view`, null, { timeout: 8000 });
                if (isMounted) setPost((prev) => prev ? { ...prev, views: res.data.views } : prev);
            } catch {
                const v = JSON.parse(sessionStorage.getItem(RECENT_VIEWS_KEY) || '{}');
                delete v[id];
                sessionStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(v));
            }
        };

        const fetchPost = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/blogs/${id}`, { timeout: 8000 });
                if (isMounted) { setPost(res.data); setError(''); }
                await markView();
            } catch (err) {
                if (isMounted) setError(err.response?.data?.message || 'Unable to load this post.');
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchPost();
        return () => { isMounted = false; };
    }, [id]);

    if (isLoading) {
        return <div className="post-detail-page"><div className="post-detail-skeleton" aria-label="Loading…" /></div>;
    }

    if (error) {
        return (
            <div className="post-detail-page">
                <Link className="back-link" to="/posts">← Back to posts</Link>
                <p className="status-message status-message--error" role="alert">{error}</p>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="post-detail-page">
                <Link className="back-link" to="/posts">← Back to posts</Link>
                <p className="status-message">Post not found.</p>
            </div>
        );
    }

    const pillClass = PILL_MAP[post.category] || 'pill--gray';

    return (
        <article className="post-detail-page">
            {/* ── Top bar ──────────────────────────────────────────────── */}
            <div className="post-detail-topbar">
                <Link className="back-link" to="/posts">← Back to posts</Link>

                {canManage && (
                    <div className="post-detail-manage">
                        <Link to={`/write?edit=${id}`} className="btn-xs btn-xs--primary">Edit</Link>
                        {confirmDelete ? (
                            <>
                                <span className="manage-confirm-label">Delete this post?</span>
                                <button className="btn-xs btn-xs--danger" onClick={handleDelete} disabled={deleting}>
                                    {deleting ? 'Deleting…' : 'Yes, delete'}
                                </button>
                                <button className="btn-xs" onClick={() => setConfirmDelete(false)}>Cancel</button>
                            </>
                        ) : (
                            <button className="btn-xs btn-xs--danger" onClick={() => setConfirmDelete(true)}>Delete</button>
                        )}
                    </div>
                )}
            </div>

            {/* ── Hero ─────────────────────────────────────────────────── */}
            <header className="post-detail-hero">
                <div className="post-detail-meta">
                    <span className={`category-pill ${pillClass}`}>{post.category || 'General'}</span>
                    <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
                </div>
                <h1>{post.title}</h1>
                {post.tags?.length > 0 && (
                    <div className="post-detail-tags" aria-label="Post tags">
                        {post.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
                    </div>
                )}
            </header>

            {/* ── Body ─────────────────────────────────────────────────── */}
            <div className="post-detail-body">
                {post.content.split(/\n+/).filter(Boolean).map((para, i) => (
                    <p key={i}>{para}</p>
                ))}
            </div>

            {/* ── Meta footer ──────────────────────────────────────────── */}
            <footer className="post-detail-footer">
                <div className="post-detail-stat">
                    <span>Author</span>
                    <strong>{post.authorName || 'Anonymous'}</strong>
                </div>
                <div className="post-detail-stat">
                    <span>Published</span>
                    <strong>{formatDate(post.createdAt)}</strong>
                </div>
                <div className="post-detail-stat">
                    <span>Views</span>
                    <strong>{post.views ?? 0}</strong>
                </div>
            </footer>

            {/* ── Contact ──────────────────────────────────────────────── */}
            <section className="contact-panel" aria-labelledby="contact-heading">
                <div className="contact-copy">
                    <span className="section-label">Continue the conversation</span>
                    <h2 id="contact-heading">Get in touch</h2>
                    <p>Have a question, correction, or collaboration idea? Drop a note below.</p>
                    <SocialLinks />
                </div>
                <form className="contact-form" onSubmit={handleContactSubmit} noValidate>
                    <div className="form-field">
                        <label htmlFor="contact-name">Name</label>
                        <input id="contact-name" name="name" type="text" placeholder="Your name" required />
                    </div>
                    <div className="form-field">
                        <label htmlFor="contact-email">Email</label>
                        <input id="contact-email" name="email" type="email" placeholder="you@example.com" required />
                    </div>
                    <div className="form-field">
                        <label htmlFor="contact-message">Message</label>
                        <textarea id="contact-message" name="message" rows={4} placeholder="Write your message…" required />
                    </div>
                    <button type="submit" className="btn-primary">Send message</button>
                    {contactStatus && <p className="form-status form-status--success" role="status">{contactStatus}</p>}
                </form>
            </section>
        </article>
    );
}
