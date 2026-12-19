import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { decodeJwt } from '../auth';

const API_URL = process.env.REACT_APP_API_URL || '';

export default function AdminLogin() {
    const { isLoggedIn, isAdmin, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/dashboard';

    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isLoggedIn && isAdmin) navigate(from, { replace: true });
    }, [isLoggedIn, isAdmin, from, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/nx7-panel/auth`, { password }, { timeout: 8000 });
            const token = data?.token;
            if (!token) throw new Error('Invalid response.');
            const payload = decodeJwt(token);
            login(token, { id: 'admin', username: 'Admin', email: '', role: 'admin', bio: '', ...payload });
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card auth-card--admin">
                <div className="auth-header">
                    <span className="section-label">Restricted access</span>
                    <h1>Admin login</h1>
                    <p>Only authorized administrators can access this panel.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-field">
                        <label htmlFor="admin-password">Admin password</label>
                        <input
                            id="admin-password" name="password" type="password"
                            placeholder="••••••••" autoComplete="current-password"
                            value={password} onChange={(e) => setPassword(e.target.value)} required
                        />
                    </div>
                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Verifying…' : 'Access panel'}
                    </button>
                    {error && <p className="form-status form-status--error" role="alert">{error}</p>}
                </form>

                <p className="auth-footer-note">
                    Regular user? <Link to="/login">Sign in here</Link>
                </p>
            </div>
        </section>
    );
}
