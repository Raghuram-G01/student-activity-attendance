const router = require('express').Router();
const {
  createActivity, getActivities, getActivity, updateActivity, submitActivity, gradeSubmission,
} = require('../controllers/activityController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getActivities);
router.post('/', authorize('teacher', 'admin'), createActivity);
router.get('/:id', getActivity);
router.put('/:id', authorize('teacher', 'admin'), updateActivity);
router.post('/:id/submit', authorize('student'), submitActivity);
router.post('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
