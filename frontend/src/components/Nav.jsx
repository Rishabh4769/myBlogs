import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Avatar = ({ username, size = 30 }) => {
    const initials = (username || '?').slice(0, 2).toUpperCase();
    const hue = [...(username || '')].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
    return (
        <span
            className="nav-avatar"
            style={{ width: size, height: size, background: `hsl(${hue}, 55%, 38%)`, fontSize: size * 0.38 }}
            aria-hidden="true"
        >
            {initials}
        </span>
    );
};

export default function Nav() {
    const { isLoggedIn, isAdmin, user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const close = () => setMenuOpen(false);
    const handleLogout = () => { logout(); close(); navigate('/'); };

    return (
        <nav className="site-nav" aria-label="Primary navigation">
            <NavLink className="brand" to="/" aria-label="CyberBlogs home" onClick={close}>
                <span className="brand-mark" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                    </svg>
                </span>
                <span>Cyber<strong>Blogs</strong></span>
            </NavLink>

            <button
                className="nav-hamburger"
                type="button"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((p) => !p)}
            >
                <span /><span /><span />
            </button>

            <ul className={`nav-links${menuOpen ? ' nav-links--open' : ''}`}>
                <li>
                    <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={close}>
                        Home
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/posts" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={close}>
                        Posts
                    </NavLink>
                </li>

                {isLoggedIn ? (
                    <>
                        <li>
                            <NavLink to="/write" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={close}>
                                Write
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/dashboard" className={({ isActive }) => `nav-link nav-link--user${isActive ? ' active' : ''}`} onClick={close}>
                                <Avatar username={user?.username} />
                                <span>{user?.username}</span>
                                {isAdmin && <span className="nav-admin-badge">admin</span>}
                            </NavLink>
                        </li>
                        <li>
                            <button type="button" className="nav-link nav-link--logout" onClick={handleLogout}>
                                Sign out
                            </button>
                        </li>
                    </>
                ) : (
                    <>
                        <li>
                            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={close}>
                                Sign in
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/signup" className={({ isActive }) => `nav-link nav-link--cta${isActive ? ' active' : ''}`} onClick={close}>
                                Sign up
                            </NavLink>
                        </li>
                    </>
                )}
            </ul>
        </nav>
    );
}
