import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/shared/Layout';
import api from '../utils/api';
import { isDemoMode, MOCK_COURSES, MOCK_ATTENDANCE } from '../utils/mockData';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'excused'];

export default function AttendancePage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [qrData, setQrData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isDemoMode()) {
      const course = MOCK_COURSES.find(c => c._id === courseId) || MOCK_COURSES[0];
      setCourse(course);
      setRecords(course.students.map(s => ({ studentId: s._id, name: s.name, rollNumber: s.rollNumber, status: 'present' })));
      return;
    }
    api.get(`/courses/${courseId}`).then(res => {
      setCourse(res.data);
      setRecords(res.data.students.map(s => ({ studentId: s._id, name: s.name, rollNumber: s.rollNumber, status: 'present' })));
    }).catch(() => toast.error('Failed to load course'));
  }, [courseId]);

  useEffect(() => {
    if (isDemoMode() || !courseId || !date) return;
    api.get(`/attendance/course/${courseId}?date=${date}`).then(res => {
      const existing = res.data;
      setRecords(prev => prev.map(r => {
        const found = existing.find(e => e.student._id === r.studentId);
        return found ? { ...r, status: found.status } : r;
      }));
    }).catch(() => {});
  }, [courseId, date]);

  const updateStatus = (studentId, status) =>
    setRecords(prev => prev.map(r => r.studentId === studentId ? { ...r, status } : r));

  const markAll = (status) => setRecords(prev => prev.map(r => ({ ...r, status })));

  const saveAttendance = async () => {
    setSaving(true);
    if (isDemoMode()) {
      setTimeout(() => { toast.success('Attendance saved! (demo)'); setSaving(false); }, 500);
      return;
    }
    try {
      await api.post('/attendance/mark-manual', { courseId, date, records });
      toast.success('Attendance saved!');
    } catch {
      toast.error('Failed to save attendance');
    } finally { setSaving(false); }
  };

  const generateQR = async () => {
    if (isDemoMode()) {
      setQrData({ qrDataURL: `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=demo-token`, expiresAt: Date.now() + 600000 });
      toast.success('QR code generated (demo)');
      return;
    }
    try {
      const res = await api.post('/attendance/generate-qr', { courseId, date });
      setQrData(res.data);
      toast.success('QR code generated (valid 10 min)');
    } catch { toast.error('Failed to generate QR'); }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{course?.name}</h2>
          <p className="text-gray-500 text-sm">{course?.code} · Mark Attendance</p>
        </div>
        <div className="flex gap-2">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field w-auto" />
          <button onClick={generateQR} className="btn-secondary text-sm">📷 Generate QR</button>
        </div>
      </div>

      {qrData && (
        <div className="card mb-6 flex items-center gap-6">
          <img src={qrData.qrDataURL} alt="QR Code" className="w-40 h-40" />
          <div>
            <p className="font-semibold">QR Attendance Code</p>
            <p className="text-sm text-gray-500">Valid until {new Date(qrData.expiresAt).toLocaleTimeString()}</p>
            <p className="text-xs text-gray-400 mt-1">Students scan this to mark themselves present</p>
            <button onClick={() => setQrData(null)} className="btn-secondary text-xs mt-2">Close</button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-700">Students ({records.length})</h3>
          <div className="flex gap-2">
            <button onClick={() => markAll('present')} className="text-xs text-green-600 hover:underline">All Present</button>
            <button onClick={() => markAll('absent')} className="text-xs text-red-600 hover:underline">All Absent</button>
          </div>
        </div>
        <div className="space-y-2">
          {records.map(r => (
            <div key={r.studentId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-sm">{r.name}</p>
                <p className="text-xs text-gray-400">{r.rollNumber}</p>
              </div>
              <div className="flex gap-1">
                {STATUS_OPTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(r.studentId, s)}
                    className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors ${
                      r.status === s
                        ? s === 'present' ? 'bg-green-500 text-white'
                        : s === 'absent' ? 'bg-red-500 text-white'
                        : s === 'late' ? 'bg-yellow-500 text-white'
                        : 'bg-blue-500 text-white'
                        : 'bg-white border text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button onClick={saveAttendance} disabled={saving} className="btn-primary w-full mt-4">
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>
    </Layout>
  );
}
