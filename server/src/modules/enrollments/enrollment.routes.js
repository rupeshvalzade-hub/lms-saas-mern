const router = require('express').Router();
const Course = require('../courses/course.model');
const Enrollment = require('./enrollment.model');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');

const DEFAULT_LESSONS = [
  { id: 'l1', title: 'Introduction & Setup' },
  { id: 'l2', title: 'Core Architecture' },
];

function getCourseLessons(course) {
  return Array.isArray(course?.lessons) && course.lessons.length > 0
    ? course.lessons
    : DEFAULT_LESSONS;
}

function recalculateEnrollmentProgress(enrollment, course) {
  const lessons = getCourseLessons(course);
  const validLessonIds = new Set(lessons.map((l) => l.id));

  const filteredCompleted = Array.from(
    new Set((enrollment.completedLessons || []).filter((id) => validLessonIds.has(id)))
  );

  enrollment.completedLessons = filteredCompleted;
  const totalLessons = lessons.length;
  const completedCount = filteredCompleted.length;

  enrollment.progressPercent =
    completedCount === 0
      ? 0
      : Math.min(100, Math.round((completedCount / totalLessons) * 100));

  enrollment.completedAt =
    completedCount === totalLessons ? enrollment.completedAt || new Date() : null;
}

router.use(authenticate, enforceTenant);

// Student's enrolled courses
router.get('/my', async (req, res, next) => {
  try {
    const items = await Enrollment.find({
      tenantId: req.tenantId,
      studentId: req.user.sub,
    })
      .populate('courseId')
      .sort({ updatedAt: -1 });

    const normalized = await Promise.all(
      items.map(async (item) => {
        if (!item.courseId) return item;
        const prevLessons = JSON.stringify(item.completedLessons || []);
        const prevPercent = item.progressPercent;
        const prevCompletedAt = item.completedAt ? item.completedAt.toISOString() : null;

        recalculateEnrollmentProgress(item, item.courseId);

        const nextCompletedAt = item.completedAt ? item.completedAt.toISOString() : null;
        if (
          prevLessons !== JSON.stringify(item.completedLessons) ||
          prevPercent !== item.progressPercent ||
          prevCompletedAt !== nextCompletedAt
        ) {
          await item.save();
        }
        return item;
      })
    );

    res.json({ success: true, data: normalized });
  } catch (err) {
    next(err);
  }
});

// Enroll in a course
router.post('/enroll/:courseId', authorizeRoles('student'), async (req, res, next) => {
  try {
    const course = await Course.findOne({
      _id: req.params.courseId,
      tenantId: req.tenantId,
    });
    if (!course) {
      return res
        .status(404)
        .json({ success: false, error: { message: 'Course not found' } });
    }

    const existing = await Enrollment.findOne({
      tenantId: req.tenantId,
      courseId: course._id,
      studentId: req.user.sub,
    });

    const enrollment = await Enrollment.findOneAndUpdate(
      { tenantId: req.tenantId, courseId: course._id, studentId: req.user.sub },
      { $setOnInsert: { completedLessons: [], progressPercent: 0, completedAt: null } },
      { upsert: true, new: true }
    ).populate('courseId');

    if (!existing) {
      const exactCount = await Enrollment.countDocuments({
        tenantId: req.tenantId,
        courseId: course._id,
      });
      await Course.updateOne(
        { _id: course._id, tenantId: req.tenantId },
        { $set: { totalEnrollments: exactCount } }
      );
    }

    res.status(201).json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
});

// Toggle lesson completion & recalculate progress
router.patch(
  '/:enrollmentId/progress',
  authorizeRoles('student'),
  async (req, res, next) => {
    try {
      const { lessonId } = req.body;
      const enrollment = await Enrollment.findOne({
        _id: req.params.enrollmentId,
        tenantId: req.tenantId,
        studentId: req.user.sub,
      }).populate('courseId');

      if (!enrollment) {
        return res
          .status(404)
          .json({ success: false, error: { message: 'Enrollment not found' } });
      }

      const lessons = getCourseLessons(enrollment.courseId);
      const validLessonIds = new Set(lessons.map((l) => l.id));

      const set = new Set(
        (enrollment.completedLessons || []).filter((id) => validLessonIds.has(id))
      );

      if (validLessonIds.has(lessonId)) {
        if (set.has(lessonId)) set.delete(lessonId);
        else set.add(lessonId);
      }

      enrollment.completedLessons = Array.from(set);
      recalculateEnrollmentProgress(enrollment, enrollment.courseId);

      await enrollment.save();
      res.json({ success: true, data: enrollment });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;