import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import Layout from '../components/shared/Layout';
import StatCard from '../components/shared/StatCard';
import api from '../utils/api';
import { isDemoMode, MOCK_COURSES, MOCK_REPORT } from '../utils/mockData';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [report, setReport] = useState([]);

  useEffect(() => {
    if (isDemoMode()) {
      setCourses(MOCK_COURSES);
      setReport(MOCK_REPORT);
      return;
    }
    Promise.all([api.get('/courses'), api.get('/reports/attendance')])
      .then(([c, r]) => { setCourses(c.data); setReport(r.data); })
      .catch(() => toast.error('Failed to load data'));
  }, []);

  const chartData = {
    labels: report.map(r => `${r.student.name} (${r.course.code})`),
    datasets: [{
      label: 'Attendance %',
      data: report.map(r => parseFloat(r.percentage.toFixed(1))),
      backgroundColor: report.map(r => r.percentage < 75 ? '#EF4444' : '#4F46E5'),
      borderRadius: 6,
    }],
  };

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Teacher Dashboard</h2>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <StatCard label="My Courses"     value={courses.length} icon="📚" color="indigo" />
        <StatCard label="Total Students" value={courses.reduce((a, c) => a + c.students.length, 0)} icon="👨🎓" color="green" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">My Courses</h3>
          <div className="space-y-3">
            {courses.map(c => (
              <div key={c._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-xs text-gray-500">{c.code} · {c.students.length} students</p>
                </div>
                <button onClick={() => navigate(`/attendance/${c._id}`)} className="btn-primary text-xs py-1.5">
                  Mark Attendance
                </button>
              </div>
            ))}
            {courses.length === 0 && <p className="text-sm text-gray-400">No courses assigned yet.</p>}
          </div>
        </div>

        {report.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-4">Attendance Overview</h3>
            <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        )}
      </div>
    </Layout>
  );
}
