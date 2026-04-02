export const isDemoMode = () => !!localStorage.getItem('demoUser');

export const MOCK_COURSES = [
  { _id: 'c1', name: 'Data Structures', code: 'CS201', credits: 4, department: 'Computer Science', semester: 'Semester 3',
    teacher: { _id: '2', name: 'Dr. John Smith', email: 'teacher@school.com' },
    students: [
      { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' },
      { _id: '4', name: 'Bob Williams',  rollNumber: 'CS002' },
    ],
    schedule: [{ day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'Lab 1' }],
  },
  { _id: 'c2', name: 'Web Development', code: 'CS301', credits: 3, department: 'Computer Science', semester: 'Semester 5',
    teacher: { _id: '2', name: 'Dr. John Smith', email: 'teacher@school.com' },
    students: [
      { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' },
    ],
    schedule: [{ day: 'Wednesday', startTime: '11:00', endTime: '12:30', room: 'Lab 2' }],
  },
];

export const MOCK_USERS = [
  { _id: '1', name: 'Admin User',     email: 'admin@school.com',   role: 'admin',   department: 'Administration',    isActive: true },
  { _id: '2', name: 'Dr. John Smith', email: 'teacher@school.com', role: 'teacher', department: 'Computer Science',  isActive: true, employeeId: 'T001' },
  { _id: '3', name: 'Alice Johnson',  email: 'alice@school.com',   role: 'student', department: 'Computer Science',  isActive: true, rollNumber: 'CS001' },
  { _id: '4', name: 'Bob Williams',   email: 'bob@school.com',     role: 'student', department: 'Computer Science',  isActive: true, rollNumber: 'CS002' },
];

export const MOCK_ATTENDANCE = [
  { _id: 'a1', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' }, date: '2024-01-15', status: 'present' },
  { _id: 'a2', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' }, date: '2024-01-17', status: 'present' },
  { _id: 'a3', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' }, date: '2024-01-22', status: 'absent' },
  { _id: 'a4', course: { _id: 'c2', name: 'Web Development',  code: 'CS301' }, student: { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' }, date: '2024-01-16', status: 'present' },
  { _id: 'a5', course: { _id: 'c2', name: 'Web Development',  code: 'CS301' }, student: { _id: '3', name: 'Alice Johnson', rollNumber: 'CS001' }, date: '2024-01-23', status: 'late' },
  { _id: 'a6', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '4', name: 'Bob Williams',  rollNumber: 'CS002' }, date: '2024-01-15', status: 'present' },
  { _id: 'a7', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '4', name: 'Bob Williams',  rollNumber: 'CS002' }, date: '2024-01-17', status: 'absent' },
  { _id: 'a8', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, student: { _id: '4', name: 'Bob Williams',  rollNumber: 'CS002' }, date: '2024-01-22', status: 'absent' },
];

export const MOCK_ACTIVITIES = [
  { _id: 'act1', title: 'Assignment 1 - Arrays & Linked Lists', description: 'Implement a singly linked list with insert, delete, and search.', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, type: 'assignment', status: 'published', dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), maxScore: 100, submissions: [] },
  { _id: 'act2', title: 'Quiz 1 - HTML & CSS Basics', description: 'Online quiz covering HTML5 semantic elements and CSS Flexbox.', course: { _id: 'c2', name: 'Web Development', code: 'CS301' }, type: 'quiz', status: 'published', scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString(), maxScore: 50, submissions: [] },
  { _id: 'act3', title: 'Mid-Term Exam', description: 'Covers topics from week 1 to week 7.', course: { _id: 'c1', name: 'Data Structures', code: 'CS201' }, type: 'exam', status: 'draft', scheduledDate: new Date(Date.now() + 14 * 86400000).toISOString(), maxScore: 100, submissions: [] },
];

export const MOCK_REPORT = [
  { student: { name: 'Alice Johnson', rollNumber: 'CS001' }, course: { name: 'Data Structures', code: 'CS201' }, present: 2, total: 3, percentage: 66.7 },
  { student: { name: 'Alice Johnson', rollNumber: 'CS001' }, course: { name: 'Web Development',  code: 'CS301' }, present: 2, total: 2, percentage: 100  },
  { student: { name: 'Bob Williams',  rollNumber: 'CS002' }, course: { name: 'Data Structures', code: 'CS201' }, present: 1, total: 3, percentage: 33.3 },
];

export const MOCK_DASHBOARD = { students: 2, teachers: 1, courses: 2, todayAttendance: 3 };

export const MOCK_LOW_ATTENDANCE = MOCK_REPORT.filter(r => r.percentage < 75);
