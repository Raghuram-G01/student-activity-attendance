import { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import Layout from '../components/shared/Layout';
import StatCard from '../components/shared/StatCard';
import QRScanner from '../components/QRScanner';
import api from '../utils/api';
import toast from 'react-hot-toast';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function StudentDashboard() {
  const [attendance, setAttendance] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/attendance/my'), api.get('/activities')])
      .then(([a, act]) => { setAttendance(a.data); setActivities(act.data); })
      .catch(() => toast.error('Failed to load data'));
  }, []);

  const presentCount = attendance.filter(r => ['present', 'late'].includes(r.status)).length;
  const absentCount = attendance.filter(r => r.status === 'absent').length;
  const percentage = attendance.length ? ((presentCount / attendance.length) * 100).toFixed(1) : 0;

  const chartData = {
    labels: ['Present', 'Absent'],
    datasets: [{ data: [presentCount, absentCount], backgroundColor: ['#4F46E5', '#EF4444'], borderWidth: 0 }],
  };

  const pending = activities.filter(a =>
    a.status === 'published' && !a.submissions?.some(s => s.student === 'me')
  );

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Student Dashboard</h2>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Attendance %" value={`${percentage}%`} icon="📊"
          color={percentage < 75 ? 'red' : 'green'} />
        <StatCard label="Classes Present" value={presentCount} icon="✅" color="green" />
        <StatCard label="Pending Activities" value={pending.length} icon="📋" color="yellow" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Attendance Summary</h3>
            <button onClick={() => setShowScanner(s => !s)} className="btn-primary text-xs py-1.5">
              {showScanner ? 'Close Scanner' : '📷 Scan QR'}
            </button>
          </div>
          {showScanner && (
            <QRScanner onClose={() => setShowScanner(false)} onSuccess={() => {
              setShowScanner(false);
              api.get('/attendance/my').then(r => setAttendance(r.data));
            }} />
          )}
          {attendance.length > 0 ? (
            <div className="flex items-center gap-6">
              <div className="w-40"><Doughnut data={chartData} /></div>
              <div className="space-y-2 text-sm">
                <p><span className="badge-present">Present</span> {presentCount}</p>
                <p><span className="badge-absent">Absent</span> {absentCount}</p>
                <p className="font-semibold text-lg">{percentage}%</p>
                {percentage < 75 && <p className="text-red-500 text-xs">⚠️ Below 75% threshold</p>}
              </div>
            </div>
          ) : <p className="text-sm text-gray-400">No attendance records yet.</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Recent Attendance</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {attendance.slice(0, 10).map(r => (
              <div key={r._id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                <div>
                  <p className="font-medium">{r.course?.name}</p>
                  <p className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString()}</p>
                </div>
                <span className={`badge-${r.status}`}>{r.status}</span>
              </div>
            ))}
            {attendance.length === 0 && <p className="text-sm text-gray-400">No records found.</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
