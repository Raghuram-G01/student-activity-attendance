const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['assignment', 'quiz', 'project', 'lab', 'exam', 'event'], required: true },
  dueDate: { type: Date },
  scheduledDate: { type: Date },
  maxScore: { type: Number, default: 100 },
  attachments: [{ name: String, url: String }],
  submissions: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: Date,
    score: Number,
    feedback: String,
    status: { type: String, enum: ['submitted', 'graded', 'late'], default: 'submitted' },
  }],
  status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' },
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
