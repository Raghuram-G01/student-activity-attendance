const AttendanceRecord = require('../models/AttendanceRecord');
const Course = require('../models/Course');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

// In-memory QR token store (use Redis in production)
const qrTokenStore = new Map();

// Teacher: generate QR token for a session
exports.generateQR = async (req, res) => {
  try {
    const { courseId, date } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.teacher.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not your course' });

    const token = uuidv4();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 min
    qrTokenStore.set(token, { courseId, date, expiresAt });

    const qrDataURL = await QRCode.toDataURL(JSON.stringify({ token, courseId, date }));
    res.json({ token, qrDataURL, expiresAt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Student: mark attendance via QR token
exports.markViaQR = async (req, res) => {
  try {
    const { token } = req.body;
    const entry = qrTokenStore.get(token);
    if (!entry || Date.now() > entry.expiresAt)
      return res.status(400).json({ message: 'QR code expired or invalid' });

    const { courseId, date } = entry;
    const course = await Course.findById(courseId);
    if (!course.students.includes(req.user._id))
      return res.status(403).json({ message: 'Not enrolled in this course' });

    const record = await AttendanceRecord.findOneAndUpdate(
      { course: courseId, student: req.user._id, date: new Date(date) },
      { status: 'present', method: 'qr', qrToken: token, markedBy: course.teacher, markedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json({ message: 'Attendance marked', record });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Attendance already marked' });
    res.status(500).json({ message: err.message });
  }
};

// Teacher/Admin: mark attendance manually
exports.markManual = async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    // records: [{ studentId, status, remarks }]
    const ops = records.map(({ studentId, status, remarks }) => ({
      updateOne: {
        filter: { course: courseId, student: studentId, date: new Date(date) },
        update: { status, remarks, method: 'manual', markedBy: req.user._id, markedAt: new Date() },
        upsert: true,
      },
    }));
    await AttendanceRecord.bulkWrite(ops);
    res.json({ message: `${records.length} records saved` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get attendance for a course on a date
exports.getCourseAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { date } = req.query;
    const filter = { course: courseId };
    if (date) filter.date = new Date(date);

    const records = await AttendanceRecord.find(filter)
      .populate('student', 'name rollNumber email')
      .sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Student: get own attendance
exports.getMyAttendance = async (req, res) => {
  try {
    const { courseId } = req.query;
    const filter = { student: req.user._id };
    if (courseId) filter.course = courseId;

    const records = await AttendanceRecord.find(filter)
      .populate('course', 'name code')
      .sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
