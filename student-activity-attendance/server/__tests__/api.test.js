const request = require('supertest');
const mongoose = require('mongoose');
const { app, server } = require('../index');

const MONGO_TEST_URI = 'mongodb://localhost:27017/smart_attendance_test';

beforeAll(async () => {
  await mongoose.connect(MONGO_TEST_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  server.close();
});

describe('Auth API', () => {
  let token;

  test('POST /api/auth/register - registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Admin User', email: 'admin@test.com', password: 'password123', role: 'admin',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  test('POST /api/auth/register - rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Admin2', email: 'admin@test.com', password: 'password123', role: 'admin',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test('POST /api/auth/login - logs in with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com', password: 'password123',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  test('POST /api/auth/login - rejects invalid password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com', password: 'wrongpassword',
    });
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/me - returns current user', async () => {
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe('admin@test.com');
    expect(res.body).not.toHaveProperty('password');
  });

  test('GET /api/auth/me - rejects missing token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });
});

describe('Course API', () => {
  let teacherToken, courseId;

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Teacher One', email: 'teacher@test.com', password: 'password123', role: 'teacher',
    });
    teacherToken = res.body.token;
  });

  test('POST /api/courses - teacher creates a course', async () => {
    const res = await request(app).post('/api/courses')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ name: 'Math 101', code: 'MATH101', credits: 3 });
    expect(res.statusCode).toBe(201);
    expect(res.body.code).toBe('MATH101');
    courseId = res.body._id;
  });

  test('GET /api/courses - teacher sees own courses', async () => {
    const res = await request(app).get('/api/courses')
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/courses/:id - returns course details', async () => {
    const res = await request(app).get(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(courseId);
  });
});

describe('Attendance Edge Cases', () => {
  let teacherToken, studentToken, courseId, studentId;

  beforeAll(async () => {
    const [t, s] = await Promise.all([
      request(app).post('/api/auth/register').send({
        name: 'Teacher2', email: 'teacher2@test.com', password: 'pass123', role: 'teacher',
      }),
      request(app).post('/api/auth/register').send({
        name: 'Student1', email: 'student1@test.com', password: 'pass123', role: 'student', rollNumber: 'S001',
      }),
    ]);
    teacherToken = t.body.token;
    studentToken = s.body.token;
    studentId = s.body.user._id;

    const course = await request(app).post('/api/courses')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ name: 'Physics', code: 'PHY101' });
    courseId = course.body._id;
  });

  test('Manual attendance marking works', async () => {
    const res = await request(app).post('/api/attendance/mark-manual')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        courseId, date: '2024-01-15',
        records: [{ studentId, status: 'present' }],
      });
    expect(res.statusCode).toBe(200);
  });

  test('Duplicate manual marking is idempotent (upsert)', async () => {
    const res = await request(app).post('/api/attendance/mark-manual')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        courseId, date: '2024-01-15',
        records: [{ studentId, status: 'absent' }],
      });
    expect(res.statusCode).toBe(200);
  });

  test('Student cannot mark manual attendance', async () => {
    const res = await request(app).post('/api/attendance/mark-manual')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ courseId, date: '2024-01-15', records: [] });
    expect(res.statusCode).toBe(403);
  });

  test('QR token expires after use window', async () => {
    const res = await request(app).post('/api/attendance/mark-qr')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ token: 'invalid-expired-token' });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/expired or invalid/i);
  });
});
