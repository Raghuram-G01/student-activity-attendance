import { useEffect, useState } from 'react';
import Layout from '../components/shared/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const TYPE_COLORS = {
  assignment: 'bg-blue-100 text-blue-700',
  quiz: 'bg-purple-100 text-purple-700',
  project: 'bg-green-100 text-green-700',
  lab: 'bg-yellow-100 text-yellow-700',
  exam: 'bg-red-100 text-red-700',
  event: 'bg-pink-100 text-pink-700',
};

const EMPTY_FORM = { title: '', description: '', course: '', type: 'assignment', dueDate: '', scheduledDate: '', maxScore: 100, status: 'draft' };

export default function ActivityPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const isTeacherOrAdmin = ['teacher', 'admin'].includes(user?.role);

  useEffect(() => {
    api.get('/activities').then(r => setActivities(r.data)).catch(() => toast.error('Failed to load activities'));
    if (isTeacherOrAdmin) api.get('/courses').then(r => setCourses(r.data)).catch(() => {});
  }, [isTeacherOrAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/activities', form);
      setActivities(prev => [res.data, ...prev]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      toast.success('Activity created!');
    } catch {
      toast.error('Failed to create activity');
    } finally {
      setSaving(false);
    }
  };

  const publishActivity = async (id) => {
    try {
      await api.put(`/activities/${id}`, { status: 'published' });
      setActivities(prev => prev.map(a => a._id === id ? { ...a, status: 'published' } : a));
      toast.success('Activity published');
    } catch {
      toast.error('Failed to publish');
    }
  };

  const submitActivity = async (id) => {
    try {
      await api.post(`/activities/${id}/submit`);
      toast.success('Submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Curriculum Activities</h2>
        {isTeacherOrAdmin && (
          <button onClick={() => setShowForm(s => !s)} className="btn-primary">
            {showForm ? 'Cancel' : '+ New Activity'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">Create Activity</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <input required placeholder="Title" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field" />
            </div>
            <div className="col-span-2">
              <textarea placeholder="Description" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field" rows={2} />
            </div>
            <select required value={form.course} onChange={e => setForm(f => ({ ...f, course: e.target.value }))} className="input-field">
              <option value="">Select Course</option>
              {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input-field">
              {['assignment','quiz','project','lab','exam','event'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <div>
              <label className="text-xs text-gray-500">Due Date</label>
              <input type="datetime-local" value={form.dueDate}
                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="text-xs text-gray-500">Scheduled Date</label>
              <input type="datetime-local" value={form.scheduledDate}
                onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))} className="input-field" />
            </div>
            <input type="number" placeholder="Max Score" value={form.maxScore}
              onChange={e => setForm(f => ({ ...f, maxScore: e.target.value }))} className="input-field" />
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <div className="col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Create Activity'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {activities.map(a => (
          <div key={a._id} className="card">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${TYPE_COLORS[a.type]}`}>{a.type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{a.status}</span>
                </div>
                <h4 className="font-semibold text-gray-800">{a.title}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{a.course?.name} · {a.course?.code}</p>
                {a.description && <p className="text-sm text-gray-600 mt-1">{a.description}</p>}
                <div className="flex gap-4 mt-2 text-xs text-gray-400">
                  {a.dueDate && <span>📅 Due: {new Date(a.dueDate).toLocaleDateString()}</span>}
                  {a.maxScore && <span>🏆 Max: {a.maxScore} pts</span>}
                  <span>👥 {a.submissions?.length || 0} submissions</span>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                {isTeacherOrAdmin && a.status === 'draft' && (
                  <button onClick={() => publishActivity(a._id)} className="btn-primary text-xs py-1.5">Publish</button>
                )}
                {user?.role === 'student' && a.status === 'published' && (
                  <button onClick={() => submitActivity(a._id)} className="btn-primary text-xs py-1.5">Submit</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <div className="card text-center text-gray-400 py-12">No activities found.</div>
        )}
      </div>
    </Layout>
  );
}
