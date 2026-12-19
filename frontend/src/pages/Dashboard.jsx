import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || '';

const Avatar = ({ username, size = 48 }) => {
    const initials = (username || '?').slice(0, 2).toUpperCase();
    const hue = [...(username || '')].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
    return (
        <div
            className="avatar"
            style={{
                width: size, height: size,
                background: `hsl(${hue}, 60%, 40%)`,
                fontSize: size * 0.38,
            }}
            aria-hidden="true"
        >
            {initials}
        </div>
    );
};

export default function Dashboard() {
    const { user, isAdmin, getToken, logout, updateUser } = useAuth();
    const navigate = useNavigate();

    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    // Bio edit
    const [editingBio, setEditingBio] = useState(false);
    const [bioValue, setBioValue] = useState(user?.bio || '');
    const [bioSaving, setBioSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchMyPosts = async () => {
            try {
                const { data } = await axios.get(
                    `${API_URL}/api/blogs?author=${user.id}`,
                    { timeout: 8000 }
                );
                setPosts(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load your posts.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchMyPosts();
    }, [user]);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`${API_URL}/api/blogs/${id}`, {
                headers: { Authorization: `Bearer ${getToken()}` },
                timeout: 8000,
            });
            setPosts((prev) => prev.filter((p) => (p._id || p.id) !== id));
            setDeleteId(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Delete failed.');
        }
    };

    const handleSaveBio = async () => {
        setBioSaving(true);
        try {
            const { data } = await axios.patch(
                `${API_URL}/api/users/me`,
                { bio: bioValue },
                { headers: { Authorization: `Bearer ${getToken()}` }, timeout: 8000 }
            );
            updateUser({ bio: data.user.bio });
            setEditingBio(false);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save bio.');
        } finally {
            setBioSaving(false);
        }
    };

    const handleLogout = () => { logout(); navigate('/'); };

    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);

    return (
        <section className="dashboard-page">
            {/* ── Profile card ─────────────────────────────────────────── */}
            <div className="profile-card">
                <div className="profile-card-left">
                    <Avatar username={user?.username} size={64} />
                    <div className="profile-info">
                        <h1 className="profile-name">
                            {user?.username}
                            {isAdmin && <span className="role-badge role-badge--admin">Admin</span>}
                            {!isAdmin && <span className="role-badge role-badge--user">Author</span>}
                        </h1>
                        <p className="profile-email">{user?.email}</p>
                        {editingBio ? (
                            <div className="bio-edit">
                                <input
                                    value={bioValue}
                                    onChange={(e) => setBioValue(e.target.value)}
                                    maxLength={200}
                                    placeholder="Write a short bio…"
                                    className="bio-input"
                                    autoFocus
                                />
                                <div className="bio-edit-actions">
                                    <button className="btn-xs btn-xs--primary" onClick={handleSaveBio} disabled={bioSaving}>
                                        {bioSaving ? 'Saving…' : 'Save'}
                                    </button>
                                    <button className="btn-xs" onClick={() => { setEditingBio(false); setBioValue(user?.bio || ''); }}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="profile-bio" onClick={() => setEditingBio(true)} title="Click to edit bio">
                                {user?.bio || <span className="bio-placeholder">Add a bio…</span>}
                                <span className="bio-edit-icon" aria-hidden="true">✎</span>
                            </p>
                        )}
                    </div>
                </div>

                <div className="profile-stats">
                    <div className="stat-chip">
                        <span className="stat-value">{posts.length}</span>
                        <span className="stat-label">Posts</span>
                    </div>
                    <div className="stat-chip">
                        <span className="stat-value">{totalViews}</span>
                        <span className="stat-label">Views</span>
                    </div>
                </div>

                <div className="profile-actions">
                    <Link to="/write" className="btn-primary btn-sm">+ New post</Link>
                    <button className="btn-ghost btn-sm" onClick={handleLogout}>Sign out</button>
                </div>
            </div>

            {/* ── Posts list ───────────────────────────────────────────── */}
            <div className="dashboard-posts">
                <h2 className="dashboard-section-title">
                    <span className="section-label" style={{ marginBottom: 0 }}>Your writing</span>
                    My Posts
                </h2>

                {isLoading && (
                    <div className="posts-loading">
                        {[1, 2, 3].map((n) => <div key={n} className="post-skeleton" />)}
                    </div>
                )}

                {!isLoading && error && (
                    <p className="status-message status-message--error" role="alert">{error}</p>
                )}

                {!isLoading && !error && posts.length === 0 && (
                    <div className="empty-state">
                        <span className="empty-icon" aria-hidden="true">📝</span>
                        <p>You haven't published anything yet.</p>
                        <Link to="/write" className="btn-primary">Write your first post</Link>
                    </div>
                )}

                {!isLoading && posts.length > 0 && (
                    <div className="dashboard-post-list">
                        {posts.map((post) => {
                            const id = post._id || post.id;
                            return (
                                <div key={id} className="dashboard-post-item">
                                    <div className="dashboard-post-meta">
                                        <span className={`category-pill pill--${post.category === 'Cyber Security' ? 'cyan' : post.category === 'Cyber Crime' ? 'red' : post.category === 'Coding' ? 'purple' : 'gray'}`}>
                                            {post.category || 'General'}
                                        </span>
                                        <span className="post-date">
                                            {post.createdAt ? new Date(post.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}
                                        </span>
                                    </div>
                                    <h3 className="dashboard-post-title">{post.title}</h3>
                                    <div className="dashboard-post-footer">
                                        <span className="post-views">{post.views || 0} views</span>
                                        <div className="dashboard-post-actions">
                                            <Link to={`/posts/${id}`} className="btn-xs">View</Link>
                                            <Link to={`/write?edit=${id}`} className="btn-xs btn-xs--primary">Edit</Link>
                                            {deleteId === id ? (
                                                <>
                                                    <button className="btn-xs btn-xs--danger" onClick={() => handleDelete(id)}>Confirm</button>
                                                    <button className="btn-xs" onClick={() => setDeleteId(null)}>Cancel</button>
                                                </>
                                            ) : (
                                                <button className="btn-xs btn-xs--danger" onClick={() => setDeleteId(id)}>Delete</button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
