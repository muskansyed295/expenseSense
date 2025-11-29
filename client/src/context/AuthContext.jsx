import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchProfile } from '../utils/authHelpers';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // if token present, load profile once
    async function init() {
      if (token) {
        try {
          const profile = await fetchProfile(token);
          setUser(profile);
        } catch (err) {
          console.error('Profile fetch failed', err);
          setUser(null);
          localStorage.removeItem('token');
          setToken('');
        }
      }
      setLoading(false);
    }
    init();
  }, [token]);

  const login = (tokenValue, userData) => {
    localStorage.setItem('token', tokenValue);
    setToken(tokenValue);
    setUser(userData || null);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
