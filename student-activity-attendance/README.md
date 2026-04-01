# Smart Curriculum Activity & Attendance Management App

A full-stack MERN application built with Design Thinking methodology.

## Project Structure

```
student-activity-attendance/
├── server/                     # Node.js + Express backend
│   ├── config/db.js            # MongoDB connection
│   ├── models/                 # Mongoose schemas
│   │   ├── User.js             # Student / Teacher / Admin
│   │   ├── Course.js           # Course with schedule
│   │   ├── AttendanceRecord.js # Per-student per-date record
│   │   └── Activity.js         # Assignments, quizzes, exams
│   ├── controllers/            # Business logic
│   ├── routes/                 # REST API routes
│   ├── middleware/auth.js      # JWT + role-based access
│   └── __tests__/api.test.js  # Supertest API tests
└── client/                     # React.js frontend
    └── src/
        ├── context/AuthContext.js
        ├── utils/api.js         # Axios with interceptors
        ├── components/
        │   ├── shared/          # Layout, Sidebar, StatCard
        │   └── QRScanner.js     # html5-qrcode scanner
        ├── pages/
        │   ├── LoginPage.js
        │   ├── AdminDashboard.js
        │   ├── TeacherDashboard.js
        │   ├── StudentDashboard.js
        │   ├── AttendancePage.js
        │   ├── ActivityPage.js
        │   └── ReportPage.js
        └── __tests__/app.test.js
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017

### Install & Run

```bash
# Install all dependencies
npm run install:all

# Run both server and client concurrently
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### Run Tests

```bash
npm run test:server   # Supertest API tests
npm run test:client   # React Testing Library tests
```

## API Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login + JWT |
| GET | /api/auth/me | Any | Current user |
| GET | /api/courses | Any | List courses |
| POST | /api/courses | Teacher/Admin | Create course |
| POST | /api/courses/:id/enroll | Admin | Enroll student |
| POST | /api/attendance/generate-qr | Teacher | Generate QR token |
| POST | /api/attendance/mark-qr | Student | Mark via QR scan |
| POST | /api/attendance/mark-manual | Teacher/Admin | Bulk manual marking |
| GET | /api/attendance/course/:id | Teacher/Admin | Course attendance |
| GET | /api/attendance/my | Student | Own attendance |
| GET | /api/activities | Any | List activities |
| POST | /api/activities | Teacher/Admin | Create activity |
| POST | /api/activities/:id/submit | Student | Submit activity |
| POST | /api/activities/:id/grade | Teacher/Admin | Grade submission |
| GET | /api/reports/attendance | Teacher/Admin | Attendance % report |
| GET | /api/reports/dashboard | Admin | Summary stats |
| GET | /api/reports/low-attendance | Teacher/Admin | Below threshold alert |
| GET | /api/users | Admin | All users |
| PATCH | /api/users/:id/toggle-status | Admin | Activate/deactivate |

## Design Thinking Summary

### Empathize
- **Students**: Struggle to track attendance across multiple courses, miss activity deadlines
- **Teachers**: Manual roll-call is time-consuming, hard to generate reports
- **Admins**: No centralized view of institution-wide attendance health

### Define (HMW)
- HMW make attendance marking faster for teachers?
- HMW give students real-time visibility into their attendance?
- HMW alert admins when students fall below the threshold?

### Ideate → Features
- QR code-based attendance (10-min expiry tokens)
- Role-based dashboards (Admin / Teacher / Student)
- Bulk manual attendance with one-click "All Present/Absent"
- Curriculum activity CRUD with submission + grading
- Analytics with bar/doughnut charts
- Low-attendance alerts with configurable threshold
- CSV export for reports

## Deployment (AWS)

```bash
# Backend on EC2 / Elastic Beanstalk
# Set environment variables:
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/smart_attendance
JWT_SECRET=<strong-random-secret>
NODE_ENV=production

# Frontend on S3 + CloudFront
npm run build   # in /client
# Upload build/ to S3 bucket with static website hosting
```
