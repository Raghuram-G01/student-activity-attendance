const router = require('express').Router();
const { attendanceReport, dashboardSummary, lowAttendanceAlert } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/attendance', authorize('admin', 'teacher'), attendanceReport);
router.get('/dashboard', authorize('admin'), dashboardSummary);
router.get('/low-attendance', authorize('admin', 'teacher'), lowAttendanceAlert);

module.exports = router;
