import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || '';

export default function Signup() {
    const { isLoggedIn, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/dashboard';

    const [form, setForm] = useState({ username: '', email: '', password: '', bio: '' });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isLoggedIn) navigate(from, { replace: true });
    }, [isLoggedIn, from, navigate]);

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/users/signup`, form, { timeout: 10000 });
            login(data.token, data.user);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Signup failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="section-label">Join the network</span>
                    <h1>Create account</h1>
                    <p>Sign up to write and publish your own posts.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-field">
                        <label htmlFor="su-username">Username</label>
                        <input
                            id="su-username" name="username" type="text"
                            placeholder="your_handle" autoComplete="username"
                            value={form.username} onChange={handleChange}
                            minLength={3} maxLength={30} required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="su-email">Email</label>
                        <input
                            id="su-email" name="email" type="email"
                            placeholder="you@example.com" autoComplete="email"
                            value={form.email} onChange={handleChange} required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="su-password">Password <span className="label-hint">(min 6 chars)</span></label>
                        <input
                            id="su-password" name="password" type="password"
                            placeholder="••••••••" autoComplete="new-password"
                            value={form.password} onChange={handleChange}
                            minLength={6} required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="su-bio">Bio <span className="label-hint">(optional)</span></label>
                        <input
                            id="su-bio" name="bio" type="text"
                            placeholder="Security researcher, developer…"
                            value={form.bio} onChange={handleChange}
                            maxLength={200}
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating account…' : 'Create account'}
                    </button>

                    {error && <p className="form-status form-status--error" role="alert">{error}</p>}
                </form>

                <p className="auth-footer-note">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </section>
    );
}
