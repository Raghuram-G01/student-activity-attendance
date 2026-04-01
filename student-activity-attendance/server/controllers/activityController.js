const Activity = require('../models/Activity');

exports.createActivity = async (req, res) => {
  try {
    const activity = await Activity.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getActivities = async (req, res) => {
  try {
    const { courseId, type, status } = req.query;
    const filter = {};
    if (courseId) filter.course = courseId;
    if (type) filter.type = type;
    if (status) filter.status = status;

    const activities = await Activity.find(filter)
      .populate('course', 'name code')
      .populate('createdBy', 'name')
      .sort({ scheduledDate: 1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id)
      .populate('course', 'name code')
      .populate('submissions.student', 'name rollNumber');
    if (!activity) return res.status(404).json({ message: 'Activity not found' });
    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });
    if (activity.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    Object.assign(activity, req.body);
    await activity.save();
    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: 'Activity not found' });

    const existing = activity.submissions.find(s => s.student.toString() === req.user._id.toString());
    if (existing) return res.status(400).json({ message: 'Already submitted' });

    const isLate = activity.dueDate && new Date() > activity.dueDate;
    activity.submissions.push({
      student: req.user._id,
      submittedAt: new Date(),
      status: isLate ? 'late' : 'submitted',
    });
    await activity.save();
    res.json({ message: isLate ? 'Submitted (late)' : 'Submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.gradeSubmission = async (req, res) => {
  try {
    const { studentId, score, feedback } = req.body;
    const activity = await Activity.findById(req.params.id);
    const submission = activity.submissions.find(s => s.student.toString() === studentId);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    submission.score = score;
    submission.feedback = feedback;
    submission.status = 'graded';
    await activity.save();
    res.json({ message: 'Graded successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
