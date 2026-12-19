import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || '';
const CATEGORIES = ['Cyber Security', 'Cyber Crime', 'Coding', 'General'];

export default function WritePost() {
    const { getToken, user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const isEditing = Boolean(editId);

    const [form, setForm] = useState({ title: '', author: user?.username || '', category: 'General', tags: '', content: '' });
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createdPostId, setCreatedPostId] = useState('');
    const [loadingEdit, setLoadingEdit] = useState(isEditing);

    // Load existing post when editing
    useEffect(() => {
        if (!editId) return;
        const fetchPost = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/blogs/${editId}`, { timeout: 8000 });
                setForm({
                    title: data.title || '',
                    author: data.authorName || user?.username || '',
                    category: data.category || 'General',
                    tags: (data.tags || []).join(', '),
                    content: data.content || '',
                });
            } catch {
                setError('Failed to load post for editing.');
            } finally {
                setLoadingEdit(false);
            }
        };
        fetchPost();
    }, [editId, user]);

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus('');
        setError('');
        setCreatedPostId('');

        const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
        const payload = {
            title: form.title.trim(),
            content: form.content.trim(),
            category: form.category,
            tags,
        };

        try {
            const token = getToken();
            if (!token) { setError('You must be signed in to publish.'); return; }

            const config = { timeout: 10000, headers: { Authorization: `Bearer ${token}` } };

            if (isEditing) {
                await axios.put(`${API_URL}/api/blogs/${editId}`, payload, config);
                setStatus('Post updated successfully.');
                setTimeout(() => navigate(`/posts/${editId}`), 1200);
            } else {
                const { data } = await axios.post(`${API_URL}/api/blogs`, payload, config);
                setCreatedPostId(data._id || data.id || '');
                setStatus('Post published successfully.');
                setForm({ title: '', author: user?.username || '', category: 'General', tags: '', content: '' });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save post. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loadingEdit) {
        return (
            <section className="write-page">
                <div className="post-skeleton" style={{ height: 400 }} />
            </section>
        );
    }

    return (
        <section className="write-page">
            <div className="page-heading">
                <span className="section-label">{isEditing ? 'Edit post' : 'Publish workspace'}</span>
                <h1>{isEditing ? 'Edit post' : 'Write a post'}</h1>
                <p>{isEditing ? 'Update your post below.' : 'Share your knowledge with the community.'}</p>
            </div>

            <form className="write-form" onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                    <div className="form-field">
                        <label htmlFor="post-title">Title <span aria-hidden="true">*</span></label>
                        <input
                            id="post-title" name="title" type="text"
                            placeholder="Give your post a compelling title"
                            value={form.title} onChange={handleChange}
                            maxLength={200} required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="post-category">Category <span aria-hidden="true">*</span></label>
                        <select id="post-category" name="category" value={form.category} onChange={handleChange} required>
                            {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                </div>

                <div className="form-field">
                    <label htmlFor="post-tags">Tags <span className="label-hint">(comma-separated)</span></label>
                    <input
                        id="post-tags" name="tags" type="text"
                        placeholder="e.g. phishing, zero-day, exploit"
                        value={form.tags} onChange={handleChange}
                    />
                </div>

                <div className="form-field form-field--full">
                    <label htmlFor="post-content">Content <span aria-hidden="true">*</span></label>
                    <textarea
                        id="post-content" name="content" rows={18}
                        placeholder="Write your full post here…"
                        value={form.content} onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? (isEditing ? 'Saving…' : 'Publishing…') : (isEditing ? 'Save changes' : 'Publish post')}
                    </button>
                    <Link to="/dashboard" className="btn-ghost">Cancel</Link>

                    {status && (
                        <p className="form-status form-status--success">
                            {status}{' '}
                            {createdPostId && <Link to={`/posts/${createdPostId}`}>View post →</Link>}
                        </p>
                    )}
                    {error && <p className="form-status form-status--error" role="alert">{error}</p>}
                </div>
            </form>
        </section>
    );
}
