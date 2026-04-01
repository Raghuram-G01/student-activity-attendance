const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'absent' },
  method: { type: String, enum: ['manual', 'qr', 'biometric'], default: 'manual' },
  qrToken: { type: String },          // token used for QR-based marking
  markedAt: { type: Date, default: Date.now },
  remarks: { type: String },
}, { timestamps: true });

// Prevent duplicate attendance for same student/course/date
attendanceRecordSchema.index({ course: 1, student: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('AttendanceRecord', attendanceRecordSchema);
