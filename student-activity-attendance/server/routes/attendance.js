const router = require('express').Router();
const {
  generateQR, markViaQR, markManual, getCourseAttendance, getMyAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/generate-qr', authorize('teacher'), generateQR);
router.post('/mark-qr', authorize('student'), markViaQR);
router.post('/mark-manual', authorize('teacher', 'admin'), markManual);
router.get('/course/:courseId', authorize('teacher', 'admin'), getCourseAttendance);
router.get('/my', authorize('student'), getMyAttendance);

module.exports = router;
