const AttendanceRecord = require('../models/AttendanceRecord');
const Activity = require('../models/Activity');
const User = require('../models/User');
const Course = require('../models/Course');

// Attendance % per student per course
exports.attendanceReport = async (req, res) => {
  try {
    const { courseId, studentId } = req.query;
    const match = {};
    if (courseId) match.course = require('mongoose').Types.ObjectId.createFromHexString(courseId);
    if (studentId) match.student = require('mongoose').Types.ObjectId.createFromHexString(studentId);

    const stats = await AttendanceRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: { course: '$course', student: '$student' },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
        },
      },
      {
        $addFields: {
          percentage: { $multiply: [{ $divide: ['$present', '$total'] }, 100] },
        },
      },
      {
        $lookup: { from: 'users', localField: '_id.student', foreignField: '_id', as: 'student' },
      },
      {
        $lookup: { from: 'courses', localField: '_id.course', foreignField: '_id', as: 'course' },
      },
      { $unwind: '$student' },
      { $unwind: '$course' },
      {
        $project: {
          'student.name': 1, 'student.rollNumber': 1,
          'course.name': 1, 'course.code': 1,
          total: 1, present: 1, percentage: 1,
        },
      },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin dashboard summary
exports.dashboardSummary = async (req, res) => {
  try {
    const [students, teachers, courses, todayAttendance] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'teacher', isActive: true }),
      Course.countDocuments({ isActive: true }),
      AttendanceRecord.countDocuments({ date: { $gte: new Date().setHours(0, 0, 0, 0) } }),
    ]);
    res.json({ students, teachers, courses, todayAttendance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Low attendance alert (below threshold)
exports.lowAttendanceAlert = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 75;
    const stats = await AttendanceRecord.aggregate([
      {
        $group: {
          _id: { course: '$course', student: '$student' },
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
        },
      },
      {
        $addFields: { percentage: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } },
      },
      { $match: { percentage: { $lt: threshold } } },
      { $lookup: { from: 'users', localField: '_id.student', foreignField: '_id', as: 'student' } },
      { $lookup: { from: 'courses', localField: '_id.course', foreignField: '_id', as: 'course' } },
      { $unwind: '$student' },
      { $unwind: '$course' },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
