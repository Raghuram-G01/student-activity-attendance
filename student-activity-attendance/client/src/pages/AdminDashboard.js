import { useEffect, useState } from 'react';
import Layout from '../components/shared/Layout';
import StatCard from '../components/shared/StatCard';
import api from '../utils/api';
import { isDemoMode, MOCK_DASHBOARD, MOCK_USERS, MOCK_LOW_ATTENDANCE } from '../utils/mockData';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [lowAttendance, setLowAttendance] = useState([]);

  useEffect(() => {
    if (isDemoMode()) {
      setSummary(MOCK_DASHBOARD);
      setUsers(MOCK_USERS);
      setLowAttendance(MOCK_LOW_ATTENDANCE);
      return;
    }
    Promise.all([
      api.get('/reports/dashboard'),
      api.get('/users'),
      api.get('/reports/low-attendance?threshold=75'),
    ])
      .then(([s, u, l]) => { setSummary(s.data); setUsers(u.data); setLowAttendance(l.data); })
      .catch(() => toast.error('Failed to load dashboard data'));
  }, []);

  const toggleStatus = async (id, isActive) => {
    if (isDemoMode()) {
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !isActive } : u));
      toast.success('User status updated (demo)');
      return;
    }
    try {
      await api.patch(`/users/${id}/toggle-status`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !isActive } : u));
      toast.success('User status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Students"          value={summary?.students}        icon="👨🎓" color="indigo" />
        <StatCard label="Teachers"          value={summary?.teachers}        icon="👩🏫" color="green"  />
        <StatCard label="Courses"           value={summary?.courses}         icon="📚"  color="yellow" />
        <StatCard label="Today's Attendance" value={summary?.todayAttendance} icon="✅"  color="green"  />
      </div>

      {lowAttendance.length > 0 && (
        <div className="card mb-8">
          <h3 className="font-semibold text-red-600 mb-3">⚠️ Low Attendance Alerts (&lt;75%)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-50">
                <tr>{['Student','Course','Present','Total','%'].map(h => (
                  <th key={h} className="text-left px-3 py-2 text-red-700">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {lowAttendance.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-2">{r.student.name}</td>
                    <td className="px-3 py-2">{r.course.code}</td>
                    <td className="px-3 py-2">{r.present}</td>
                    <td className="px-3 py-2">{r.total}</td>
                    <td className="px-3 py-2 font-semibold text-red-600">{r.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">User Management</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Name','Email','Role','Status','Action'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-gray-600">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{u.name}</td>
                  <td className="px-3 py-2 text-gray-500">{u.email}</td>
                  <td className="px-3 py-2 capitalize">{u.role}</td>
                  <td className="px-3 py-2">
                    <span className={u.isActive ? 'badge-present' : 'badge-absent'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <button onClick={() => toggleStatus(u._id, u.isActive)} className="text-xs text-primary hover:underline">
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
