import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * RequireAuth — protects routes that need a logged-in user.
 * Pass role="admin" to additionally require admin role.
 */
export default function RequireAuth({ children, role }) {
    const { isLoggedIn, isAdmin } = useAuth();
    const location = useLocation();

    if (!isLoggedIn) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (role === 'admin' && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}
