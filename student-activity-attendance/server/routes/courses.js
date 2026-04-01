const router = require('express').Router();
const { createCourse, getCourses, getCourse, updateCourse, enrollStudent } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getCourses);
router.post('/', authorize('admin', 'teacher'), createCourse);
router.get('/:id', getCourse);
router.put('/:id', authorize('admin', 'teacher'), updateCourse);
router.post('/:id/enroll', authorize('admin'), enrollStudent);

module.exports = router;
