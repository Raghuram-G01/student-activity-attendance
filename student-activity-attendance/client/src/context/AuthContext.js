import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

const DEMO_USERS = [
  { _id: '1', name: 'Admin User',     email: 'admin@school.com',   password: 'admin123',   role: 'admin',   department: 'Administration' },
  { _id: '2', name: 'Dr. John Smith', email: 'teacher@school.com', password: 'teacher123', role: 'teacher', department: 'Computer Science', employeeId: 'T001' },
  { _id: '3', name: 'Alice Johnson',  email: 'alice@school.com',   password: 'student123', role: 'student', department: 'Computer Science', rollNumber: 'CS001' },
  { _id: '4', name: 'Bob Williams',   email: 'bob@school.com',     password: 'student123', role: 'student', department: 'Computer Science', rollNumber: 'CS002' },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('demoUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setLoading(false);
      return;
    }
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    // Demo mode — match against hardcoded users
    const demo = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (demo) {
      const { password: _, ...safeUser } = demo;
      localStorage.setItem('demoUser', JSON.stringify(safeUser));
      setUser(safeUser);
      return safeUser;
    }
    // Real backend login
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('demoUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
