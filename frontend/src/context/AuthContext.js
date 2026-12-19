import { createContext, useCallback, useContext, useState } from 'react';
import {
    clearStoredUser, clearToken,
    getStoredUser, getToken,
    isAuthenticated,
    setStoredUser, setToken,
    decodeJwt,
} from '../auth';

const AuthContext = createContext(null);

const deriveState = () => {
    if (!isAuthenticated()) return { user: null, isLoggedIn: false, isAdmin: false };
    const user = getStoredUser();
    const payload = decodeJwt(getToken());
    return {
        user,
        isLoggedIn: true,
        isAdmin: payload?.role === 'admin',
    };
};

export function AuthProvider({ children }) {
    const [state, setState] = useState(deriveState);

    const login = useCallback((token, userData) => {
        setToken(token);
        setStoredUser(userData);
        const payload = decodeJwt(token);
        setState({ user: userData, isLoggedIn: true, isAdmin: payload?.role === 'admin' });
    }, []);

    const logout = useCallback(() => {
        clearToken();
        clearStoredUser();
        setState({ user: null, isLoggedIn: false, isAdmin: false });
    }, []);

    const updateUser = useCallback((updates) => {
        setState((prev) => {
            const updated = { ...prev.user, ...updates };
            setStoredUser(updated);
            return { ...prev, user: updated };
        });
    }, []);

    const getAuthToken = useCallback(() => getToken(), []);

    return (
        <AuthContext.Provider value={{
            ...state,
            login,
            logout,
            updateUser,
            getToken: getAuthToken,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
};
