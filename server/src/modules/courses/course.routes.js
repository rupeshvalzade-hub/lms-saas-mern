const router = require('express').Router();
const Course = require('./course.model');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');

router.use(authenticate, enforceTenant);

router.get('/', async (req, res, next) => {
  try {
    const filter = { tenantId: req.tenantId };
    if (req.user.role === 'student') filter.status = 'PUBLISHED';
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authorizeRoles('admin', 'super_admin', 'instructor'),
  async (req, res, next) => {
    try {
      const slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const course = await Course.create({
        ...req.body,
        slug,
        tenantId: req.tenantId,
        instructorId: req.user.sub,
      });
      res.status(201).json({ success: true, data: course });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/:id',
  authorizeRoles('admin', 'super_admin', 'instructor'),
  async (req, res, next) => {
    try {
      const query = { _id: req.params.id, tenantId: req.tenantId };

      // Instructors only delete their own courses; admins/super_admins can delete any in tenant
      if (req.user.role === 'instructor') {
        query.instructorId = req.user.sub;
      }

      const deleted = await Course.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: { message: 'Course not found or not authorized to delete' },
        });
      }

      res.json({ success: true, message: 'Course deleted successfully' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;