import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎓</div>
          <h1 className="text-2xl font-bold text-gray-800">SmartAttend</h1>
          <p className="text-gray-500 text-sm mt-1">Curriculum & Attendance Management</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email" required
              className="input-field"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password" required
              className="input-field"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="mt-6 border border-dashed border-gray-200 rounded-lg p-4">
          <p className="text-xs font-semibold text-gray-500 mb-2 text-center">🔑 Demo Credentials</p>
          <div className="space-y-1">
            {[
              { role: 'Admin',   email: 'admin@school.com',   pass: 'admin123' },
              { role: 'Teacher', email: 'teacher@school.com', pass: 'teacher123' },
              { role: 'Student', email: 'alice@school.com',   pass: 'student123' },
            ].map(({ role, email, pass }) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ email, password: pass })}
                className="w-full text-left px-3 py-1.5 rounded hover:bg-indigo-50 transition-colors"
              >
                <span className="text-xs font-medium text-indigo-600 w-14 inline-block">{role}</span>
                <span className="text-xs text-gray-500">{email}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">Click a role to auto-fill</p>
        </div>
      </div>
    </div>
  );
}
