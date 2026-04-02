import { useEffect, useState } from 'react';
import Layout from '../components/shared/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { isDemoMode, MOCK_ACTIVITIES, MOCK_COURSES } from '../utils/mockData';
import toast from 'react-hot-toast';

const TYPE_COLORS = {
  assignment: 'bg-blue-100 text-blue-700',
  quiz:       'bg-purple-100 text-purple-700',
  project:    'bg-green-100 text-green-700',
  lab:        'bg-yellow-100 text-yellow-700',
  exam:       'bg-red-100 text-red-700',
  event:      'bg-pink-100 text-pink-700',
};

// Only these types allow student submission
const SUBMITTABLE_TYPES = ['assignment', 'quiz'];

const EMPTY_FORM = {
  title: '', description: '', course: '', type: 'assignment',
  dueDate: '', scheduledDate: '', maxScore: 100, status: 'draft',
};

export default function ActivityPage() {
  const { user } = useAuth();
  const [activities, setActivities]     = useState([]);
  const [courses, setCourses]           = useState([]);
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [saving, setSaving]             = useState(false);
  // submission modal state
  const [submitModal, setSubmitModal]   = useState(null); // holds activity object
  const [submitText, setSubmitText]     = useState('');
  const [submitting, setSubmitting]     = useState(false);
  // track which activity IDs this student has submitted
  const [submitted, setSubmitted]       = useState(new Set());

  const isTeacherOrAdmin = ['teacher', 'admin'].includes(user?.role);

  useEffect(() => {
    if (isDemoMode()) {
      setActivities(MOCK_ACTIVITIES);
      if (isTeacherOrAdmin) setCourses(MOCK_COURSES);
      return;
    }
    api.get('/activities').then(r => setActivities(r.data)).catch(() => toast.error('Failed to load activities'));
    if (isTeacherOrAdmin) api.get('/courses').then(r => setCourses(r.data)).catch(() => {});
  }, [isTeacherOrAdmin]);

  // ── Create activity (teacher/admin) ──────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    if (isDemoMode()) {
      const newActivity = {
        ...form, _id: `act${Date.now()}`,
        course: courses.find(c => c._id === form.course) || { name: 'Demo Course', code: 'DEMO' },
        submissions: [],
      };
      setActivities(prev => [newActivity, ...prev]);
      setForm(EMPTY_FORM); setShowForm(false);
      toast.success('Activity created! (demo)');
      setSaving(false);
      return;
    }
    try {
      const res = await api.post('/activities', form);
      setActivities(prev => [res.data, ...prev]);
      setForm(EMPTY_FORM); setShowForm(false);
      toast.success('Activity created!');
    } catch { toast.error('Failed to create activity'); }
    finally { setSaving(false); }
  };

  // ── Publish activity (teacher/admin) ─────────────────────────────────────
  const publishActivity = async (id) => {
    if (isDemoMode()) {
      setActivities(prev => prev.map(a => a._id === id ? { ...a, status: 'published' } : a));
      toast.success('Activity published! (demo)');
      return;
    }
    try {
      await api.put(`/activities/${id}`, { status: 'published' });
      setActivities(prev => prev.map(a => a._id === id ? { ...a, status: 'published' } : a));
      toast.success('Activity published');
    } catch { toast.error('Failed to publish'); }
  };

  // ── Open submission modal ─────────────────────────────────────────────────
  const openSubmitModal = (activity) => {
    setSubmitText('');
    setSubmitModal(activity);
  };

  // ── Confirm submission ────────────────────────────────────────────────────
  const confirmSubmit = async () => {
    if (!submitText.trim()) {
      toast.error('Please write your answer before submitting.');
      return;
    }
    setSubmitting(true);
    if (isDemoMode()) {
      setTimeout(() => {
        setSubmitted(prev => new Set(prev).add(submitModal._id));
        setActivities(prev => prev.map(a =>
          a._id === submitModal._id
            ? { ...a, submissions: [...(a.submissions || []), { student: user._id }] }
            : a
        ));
        toast.success('Submitted successfully! (demo)');
        setSubmitModal(null);
        setSubmitting(false);
      }, 600);
      return;
    }
    try {
      await api.post(`/activities/${submitModal._id}/submit`, { answer: submitText });
      setSubmitted(prev => new Set(prev).add(submitModal._id));
      setActivities(prev => prev.map(a =>
        a._id === submitModal._id
          ? { ...a, submissions: [...(a.submissions || []), { student: user._id }] }
          : a
      ));
      toast.success('Submitted successfully!');
      setSubmitModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setSubmitting(false); }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const hasSubmitted = (activity) =>
    submitted.has(activity._id) ||
    activity.submissions?.some(s => s.student === user?._id || s.student?._id === user?._id);

  const canSubmit = (activity) =>
    user?.role === 'student' &&
    activity.status === 'published' &&
    SUBMITTABLE_TYPES.includes(activity.type) &&
    !hasSubmitted(activity);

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

      {/* ── Create form ── */}
      {showForm && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-700 mb-4">Create Activity</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <input required placeholder="Title" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field" />
            </div>
            <div className="col-span-2">
              <textarea placeholder="Description / Instructions for students" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input-field" rows={3} />
            </div>
            <select required value={form.course}
              onChange={e => setForm(f => ({ ...f, course: e.target.value }))} className="input-field">
              <option value="">Select Course</option>
              {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
            <select value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input-field">
              {['assignment','quiz','project','lab','exam','event'].map(t =>
                <option key={t} value={t}>{t}</option>
              )}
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
            <select value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <div className="col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Create Activity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Activity list ── */}
      <div className="grid gap-4">
        {activities.map(a => (
          <div key={a._id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${TYPE_COLORS[a.type]}`}>
                    {a.type}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    a.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {a.status}
                  </span>
                  {SUBMITTABLE_TYPES.includes(a.type) && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-500">
                      submittable
                    </span>
                  )}
                </div>

                <h4 className="font-semibold text-gray-800">{a.title}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{a.course?.name} · {a.course?.code}</p>
                {a.description && (
                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{a.description}</p>
                )}

                <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-400">
                  {a.dueDate       && <span>📅 Due: {new Date(a.dueDate).toLocaleDateString()}</span>}
                  {a.scheduledDate && <span>🗓 Scheduled: {new Date(a.scheduledDate).toLocaleDateString()}</span>}
                  {a.maxScore      && <span>🏆 Max: {a.maxScore} pts</span>}
                  <span>👥 {a.submissions?.length || 0} submissions</span>
                </div>
              </div>

              {/* ── Action buttons ── */}
              <div className="flex flex-col gap-2 items-end shrink-0">
                {/* Teacher/Admin: publish draft */}
                {isTeacherOrAdmin && a.status === 'draft' && (
                  <button onClick={() => publishActivity(a._id)} className="btn-primary text-xs py-1.5">
                    Publish
                  </button>
                )}

                {/* Student: submit only assignment or quiz */}
                {user?.role === 'student' && a.status === 'published' && (
                  SUBMITTABLE_TYPES.includes(a.type) ? (
                    hasSubmitted(a) ? (
                      <span className="text-xs px-3 py-1.5 rounded-lg bg-green-100 text-green-700 font-medium">
                        ✅ Submitted
                      </span>
                    ) : (
                      <button onClick={() => openSubmitModal(a)} className="btn-primary text-xs py-1.5">
                        Submit
                      </button>
                    )
                  ) : (
                    <span className="text-xs text-gray-400 italic">View only</span>
                  )
                )}
              </div>
            </div>
          </div>
        ))}

        {activities.length === 0 && (
          <div className="card text-center text-gray-400 py-12">No activities found.</div>
        )}
      </div>

      {/* ── Submission Modal ── */}
      {submitModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${TYPE_COLORS[submitModal.type]}`}>
                  {submitModal.type}
                </span>
                {submitModal.dueDate && (
                  <span className="text-xs text-gray-400">
                    📅 Due: {new Date(submitModal.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-gray-800">{submitModal.title}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{submitModal.course?.name} · {submitModal.course?.code}</p>
              {submitModal.description && (
                <p className="text-sm text-gray-600 mt-2 p-3 bg-gray-50 rounded-lg whitespace-pre-line">
                  {submitModal.description}
                </p>
              )}
            </div>

            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Answer / Submission <span className="text-red-500">*</span>
              </label>
              <textarea
                className="input-field"
                rows={6}
                placeholder={
                  submitModal.type === 'quiz'
                    ? 'Write your quiz answers here...'
                    : 'Write your assignment response, paste your code, or describe your work...'
                }
                value={submitText}
                onChange={e => setSubmitText(e.target.value)}
              />
              {submitModal.maxScore && (
                <p className="text-xs text-gray-400 mt-1">🏆 Max score: {submitModal.maxScore} pts</p>
              )}
            </div>

            <div className="px-6 pb-6 flex gap-3 justify-end">
              <button
                onClick={() => setSubmitModal(null)}
                className="btn-secondary"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                disabled={submitting || !submitText.trim()}
                className="btn-primary"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
