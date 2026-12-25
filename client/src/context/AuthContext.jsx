import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setUser(res.data?.data ?? null))
      .catch(() => {
        localStorage.removeItem('accessToken');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const res = await api.post('/auth/login', {
      email: normalizedEmail,
      password,
    });

    const payload = res.data?.data;
    if (payload?.accessToken) {
      localStorage.setItem('accessToken', payload.accessToken);
    }
    setUser(payload?.user ?? null);
    return payload?.user;
  };

  const register = async (formData) => {
    const payload = {
      ...formData,
      email: formData.email?.trim().toLowerCase(),
      tenantId: formData.tenantId?.trim() || 'tenant-1',
    };
    const res = await api.post('/auth/register', payload);
    return res.data?.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('accessToken');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);