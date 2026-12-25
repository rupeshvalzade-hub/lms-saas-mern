const router = require('express').Router();
const User = require('../auth/auth.model');
const Course = require('../courses/course.model');
const Enrollment = require('../enrollments/enrollment.model');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');

router.get(
  '/admin',
  authenticate,
  enforceTenant,
  authorizeRoles('admin', 'super_admin'),
  async (req, res, next) => {
    try {
      const filter = { tenantId: req.tenantId };
      const [
        totalUsers,
        totalStudents,
        totalInstructors,
        totalCourses,
        totalEnrollments,
        completed,
        courses,
        enrollmentCounts,
      ] = await Promise.all([
        User.countDocuments(filter),
        User.countDocuments({ ...filter, role: 'student' }),
        User.countDocuments({ ...filter, role: 'instructor' }),
        Course.countDocuments(filter),
        Enrollment.countDocuments(filter),
        Enrollment.countDocuments({
          ...filter,
          $or: [{ status: 'COMPLETED' }, { progressPercent: 100 }, { completedAt: { $ne: null } }],
        }),
        Course.find(filter).sort({ totalEnrollments: -1 }).limit(10).lean(),
        Enrollment.aggregate([
          { $match: filter },
          { $group: { _id: '$courseId', count: { $sum: 1 } } },
        ]),
      ]);

      const countMap = new Map(
        enrollmentCounts.map((row) => [String(row._id), row.count])
      );

      const topCourses = courses
        .map((c) => ({
          ...c,
          totalEnrollments: countMap.get(String(c._id)) ?? c.totalEnrollments ?? 0,
        }))
        .sort((a, b) => b.totalEnrollments - a.totalEnrollments)
        .slice(0, 5);

      res.json({
        success: true,
        data: {
          totalUsers,
          totalStudents,
          totalInstructors,
          totalCourses,
          totalEnrollments,
          completionRate: totalEnrollments
            ? Math.round((completed / totalEnrollments) * 100)
            : 0,
          certificatesIssued: completed,
          topCourses,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;