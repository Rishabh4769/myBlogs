import axios from 'axios';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PILL_MAP = {
    'Cyber Security': 'pill--cyan',
    'Cyber Crime':    'pill--red',
    'Coding':         'pill--purple',
    'General':        'pill--gray',
};

export default function PostSection({ post, onDeleted }) {
    const { isAdmin, isLoggedIn, user, getToken } = useAuth();
    const postId = post._id || post.id;
    const pillClass = PILL_MAP[post.category] || 'pill--gray';

    const date = post.createdAt
        ? new Date(post.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Recently';

    const excerpt = post.content
        ? post.content.replace(/\n+/g, ' ').slice(0, 150).trimEnd() + (post.content.length > 150 ? '…' : '')
        : '';

    // Can manage = admin OR post owner
    const canManage = isAdmin || (isLoggedIn && post.authorId && post.authorId === user?.id);

    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async (e) => {
        e.preventDefault();
        setDeleting(true);
        try {
            await axios.delete(`${(process.env.REACT_APP_API_URL || '')}/api/blogs/${postId}`, {
                headers: { Authorization: `Bearer ${getToken()}` },
                timeout: 8000,
            });
            onDeleted?.(postId);
        } catch (err) {
            alert(err.response?.data?.message || 'Delete failed.');
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    return (
        <article className="post-card">
            <div className="post-card-top">
                <span className={`category-pill ${pillClass}`}>{post.category || 'General'}</span>
                <time className="post-date" dateTime={post.createdAt}>{date}</time>
            </div>

            <h2 className="post-card-title">{post.title}</h2>

            {excerpt && <p className="post-card-excerpt">{excerpt}</p>}

            {post.tags?.length > 0 && (
                <div className="post-card-tags" aria-label="Post tags">
                    {post.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="tag">#{tag}</span>
                    ))}
                </div>
            )}

            <div className="post-card-footer">
                <div className="post-card-footer-left">
                    <span className="post-views">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5ZM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5Zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3Z" />
                        </svg>
                        {post.views || 0}
                    </span>
                    {post.authorName && (
                        <span className="post-views">by {post.authorName}</span>
                    )}
                </div>

                <div className="post-card-footer-right">
                    {canManage && (
                        confirmDelete ? (
                            <div className="card-delete-confirm">
                                <button className="btn-xs btn-xs--danger" onClick={handleDelete} disabled={deleting}>
                                    {deleting ? '…' : 'Confirm'}
                                </button>
                                <button className="btn-xs" onClick={() => setConfirmDelete(false)}>Cancel</button>
                            </div>
                        ) : (
                            <button
                                className="btn-xs btn-xs--danger card-delete-btn"
                                onClick={() => setConfirmDelete(true)}
                                aria-label={`Delete post: ${post.title}`}
                            >
                                Delete
                            </button>
                        )
                    )}
                    {postId && (
                        <Link className="read-more" to={`/posts/${postId}`} aria-label={`Read: ${post.title}`}>
                            Read →
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}
