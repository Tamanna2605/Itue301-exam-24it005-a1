import { createContext, useContext, useState, useCallback } from 'react';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem('swiftparcel-auth')) || { customer: null, token: null, role: null }; }
    catch { return { customer: null, token: null, role: null }; }
  });
  const login = useCallback((data) => {
    const next = { customer: data.customer, token: data.token, role: data.customer.role };
    setAuth(next);
    localStorage.setItem('swiftparcel-auth', JSON.stringify(next));
  }, []);
  const logout = useCallback(() => {
    const empty = { customer: null, token: null, role: null };
    setAuth(empty);
    localStorage.removeItem('swiftparcel-auth');
  }, []);
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
