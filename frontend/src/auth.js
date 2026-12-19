const TOKEN_KEY = 'myblogs_token';
const USER_KEY  = 'myblogs_user';

// ── Storage ───────────────────────────────────────────────────────────────────
export const getToken = () =>
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;

export const setToken = (token) =>
    typeof window !== 'undefined' && localStorage.setItem(TOKEN_KEY, token);

export const clearToken = () =>
    typeof window !== 'undefined' && localStorage.removeItem(TOKEN_KEY);

export const getStoredUser = () => {
    if (typeof window === 'undefined') return null;
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
};

export const setStoredUser = (user) =>
    typeof window !== 'undefined' && localStorage.setItem(USER_KEY, JSON.stringify(user));

export const clearStoredUser = () =>
    typeof window !== 'undefined' && localStorage.removeItem(USER_KEY);

// ── JWT helpers ───────────────────────────────────────────────────────────────
export const decodeJwt = (token) => {
    try {
        const b64 = token.split('.')[1];
        if (!b64) return null;
        return JSON.parse(atob(b64.replace(/-/g, '+').replace(/_/g, '/')));
    } catch { return null; }
};

export const isTokenValid = (token) => {
    if (!token) return false;
    const payload = decodeJwt(token);
    if (!payload) return false;
    if (payload.exp && Date.now() >= payload.exp * 1000) {
        clearToken();
        clearStoredUser();
        return false;
    }
    return true;
};

// ── Convenience ───────────────────────────────────────────────────────────────
export const isAuthenticated = () => isTokenValid(getToken());

// Legacy aliases kept so old imports don't break
export const getAdminToken       = getToken;
export const setAdminToken       = setToken;
export const clearAdminToken     = clearToken;
export const isAdminAuthenticated = () => {
    const token = getToken();
    if (!isTokenValid(token)) return false;
    return decodeJwt(token)?.role === 'admin';
};
