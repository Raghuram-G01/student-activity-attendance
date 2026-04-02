import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import Layout from '../components/shared/Layout';
import api from '../utils/api';
import { isDemoMode, MOCK_REPORT, MOCK_COURSES } from '../utils/mockData';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function ReportPage() {
  const [report, setReport]   = useState([]);
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({ courseId: '', threshold: 75 });

  useEffect(() => {
    if (isDemoMode()) {
      setCourses(MOCK_COURSES);
      setReport(MOCK_REPORT);
      return;
    }
    api.get('/courses').then(r => setCourses(r.data)).catch(() => {});
    fetchReport();
  }, []); // eslint-disable-line

  const fetchReport = async () => {
    if (isDemoMode()) {
      const filtered = filters.courseId
        ? MOCK_REPORT.filter(r => r.course.code === MOCK_COURSES.find(c => c._id === filters.courseId)?.code)
        : MOCK_REPORT;
      setReport(filtered);
      return;
    }
    try {
      const params = new URLSearchParams();
      if (filters.courseId) params.append('courseId', filters.courseId);
      const res = await api.get(`/reports/attendance?${params}`);
      setReport(res.data);
    } catch { toast.error('Failed to load report'); }
  };

  const chartData = {
    labels: report.map(r => r.student.name),
    datasets: [{
      label: 'Attendance %',
      data: report.map(r => parseFloat(r.percentage.toFixed(1))),
      backgroundColor: report.map(r => r.percentage < filters.threshold ? '#EF4444' : '#4F46E5'),
      borderRadius: 6,
    }],
  };

  const exportCSV = () => {
    const rows = [['Student','Roll No','Course','Present','Total','Percentage']];
    report.forEach(r => rows.push([r.student.name, r.student.rollNumber || '', r.course.code, r.present, r.total, r.percentage.toFixed(1) + '%']));
    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = 'attendance_report.csv'; a.click();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Attendance Reports</h2>
        <button onClick={exportCSV} className="btn-secondary text-sm">⬇️ Export CSV</button>
      </div>

      <div className="card mb-6">
        <div className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-40">
            <label className="text-sm text-gray-600 mb-1 block">Filter by Course</label>
            <select value={filters.courseId} onChange={e => setFilters(f => ({ ...f, courseId: e.target.value }))} className="input-field">
              <option value="">All Courses</option>
              {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Alert Threshold (%)</label>
            <input type="number" min={0} max={100} value={filters.threshold}
              onChange={e => setFilters(f => ({ ...f, threshold: Number(e.target.value) }))}
              className="input-field w-28" />
          </div>
          <button onClick={fetchReport} className="btn-primary">Apply</button>
        </div>
      </div>

      {report.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">Attendance Chart</h3>
          <Bar data={chartData} options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { min: 0, max: 100, ticks: { callback: v => v + '%' } } },
          }} />
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">Detailed Report</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{['Student','Roll No','Course','Present','Total','Percentage','Status'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-gray-600">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {report.map((r, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{r.student.name}</td>
                  <td className="px-3 py-2 text-gray-500">{r.student.rollNumber || '—'}</td>
                  <td className="px-3 py-2">{r.course.code}</td>
                  <td className="px-3 py-2">{r.present}</td>
                  <td className="px-3 py-2">{r.total}</td>
                  <td className="px-3 py-2 font-semibold">{r.percentage.toFixed(1)}%</td>
                  <td className="px-3 py-2">
                    <span className={r.percentage < filters.threshold ? 'badge-absent' : 'badge-present'}>
                      {r.percentage < filters.threshold ? 'Low' : 'Good'}
                    </span>
                  </td>
                </tr>
              ))}
              {report.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No data found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
