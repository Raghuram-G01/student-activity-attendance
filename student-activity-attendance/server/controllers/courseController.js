const Course = require('../models/Course');
const User = require('../models/User');

exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create({ ...req.body, teacher: req.body.teacher || req.user._id });
    await User.findByIdAndUpdate(course.teacher, { $addToSet: { teachingCourses: course._id } });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCourses = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'teacher') filter.teacher = req.user._id;
    if (req.user.role === 'student') filter.students = req.user._id;

    const courses = await Course.find(filter)
      .populate('teacher', 'name email')
      .populate('students', 'name rollNumber');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name rollNumber email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.enrollStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { students: studentId } },
      { new: true }
    );
    await User.findByIdAndUpdate(studentId, { $addToSet: { enrolledCourses: course._id } });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
