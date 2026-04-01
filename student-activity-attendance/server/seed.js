const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Course = require('./models/Course');
const Activity = require('./models/Activity');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Course.deleteMany(), Activity.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const [admin, teacher, student1, student2] = await User.create([
    { name: 'Admin User',     email: 'admin@school.com',   password: 'admin123',   role: 'admin',   department: 'Administration' },
    { name: 'Dr. John Smith', email: 'teacher@school.com', password: 'teacher123', role: 'teacher', employeeId: 'T001', department: 'Computer Science' },
    { name: 'Alice Johnson',  email: 'alice@school.com',   password: 'student123', role: 'student', rollNumber: 'CS001', department: 'Computer Science' },
    { name: 'Bob Williams',   email: 'bob@school.com',     password: 'student123', role: 'student', rollNumber: 'CS002', department: 'Computer Science' },
  ]);
  console.log('Created users');

  // Create courses
  const [course1, course2] = await Course.create([
    {
      name: 'Data Structures', code: 'CS201',
      teacher: teacher._id,
      students: [student1._id, student2._id],
      department: 'Computer Science', semester: 'Semester 3', credits: 4,
      schedule: [{ day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'Lab 1' }],
    },
    {
      name: 'Web Development', code: 'CS301',
      teacher: teacher._id,
      students: [student1._id],
      department: 'Computer Science', semester: 'Semester 5', credits: 3,
      schedule: [{ day: 'Wednesday', startTime: '11:00', endTime: '12:30', room: 'Lab 2' }],
    },
  ]);
  console.log('Created courses');

  // Link courses to teacher and students
  await User.findByIdAndUpdate(teacher._id, { teachingCourses: [course1._id, course2._id] });
  await User.findByIdAndUpdate(student1._id, { enrolledCourses: [course1._id, course2._id] });
  await User.findByIdAndUpdate(student2._id, { enrolledCourses: [course1._id] });

  // Create activities
  await Activity.create([
    {
      title: 'Assignment 1 - Arrays & Linked Lists',
      description: 'Implement a singly linked list with insert, delete, and search operations.',
      course: course1._id, createdBy: teacher._id,
      type: 'assignment', status: 'published',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      maxScore: 100,
    },
    {
      title: 'Quiz 1 - HTML & CSS Basics',
      description: 'Online quiz covering HTML5 semantic elements and CSS Flexbox.',
      course: course2._id, createdBy: teacher._id,
      type: 'quiz', status: 'published',
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      maxScore: 50,
    },
    {
      title: 'Mid-Term Exam',
      description: 'Covers topics from week 1 to week 7.',
      course: course1._id, createdBy: teacher._id,
      type: 'exam', status: 'draft',
      scheduledDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      maxScore: 100,
    },
  ]);
  console.log('Created activities');

  console.log('\n✅ Seed complete! Demo credentials:\n');
  console.log('  Role     | Email                | Password');
  console.log('  ---------|----------------------|-----------');
  console.log('  Admin    | admin@school.com     | admin123');
  console.log('  Teacher  | teacher@school.com   | teacher123');
  console.log('  Student  | alice@school.com     | student123');
  console.log('  Student  | bob@school.com       | student123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
