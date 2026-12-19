import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || '';

export default function Login() {
    const { isLoggedIn, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/dashboard';

    const [form, setForm] = useState({ email: '', password: '' });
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
            const { data } = await axios.post(`${API_URL}/api/users/login`, form, { timeout: 10000 });
            login(data.token, data.user);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="section-label">Welcome back</span>
                    <h1>Sign in</h1>
                    <p>Access your dashboard and manage your posts.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-field">
                        <label htmlFor="li-email">Email</label>
                        <input
                            id="li-email" name="email" type="email"
                            placeholder="you@example.com" autoComplete="email"
                            value={form.email} onChange={handleChange} required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="li-password">Password</label>
                        <input
                            id="li-password" name="password" type="password"
                            placeholder="••••••••" autoComplete="current-password"
                            value={form.password} onChange={handleChange} required
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing in…' : 'Sign in'}
                    </button>

                    {error && <p className="form-status form-status--error" role="alert">{error}</p>}
                </form>

                <p className="auth-footer-note">
                    No account? <Link to="/signup">Create one</Link>
                </p>
                <p className="auth-footer-note" style={{ marginTop: '8px' }}>
                    Admin? <Link to="/admin/login">Admin login</Link>
                </p>
            </div>
        </section>
    );
}
