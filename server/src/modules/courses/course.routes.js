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

router.patch(
  '/:id',
  authorizeRoles('admin', 'super_admin', 'instructor'),
  async (req, res, next) => {
    try {
      const updates = {};

      if (typeof req.body.title === 'string') {
        const cleanTitle = req.body.title.trim();
        if (
          cleanTitle.length < 3 ||
          cleanTitle.length > 100 ||
          !/[a-zA-Z]/.test(cleanTitle)
        ) {
          return res.status(400).json({
            success: false,
            error: { message: 'Invalid course title' },
          });
        }
        updates.title = cleanTitle;
        updates.slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }

      if (typeof req.body.description === 'string') {
        const cleanDesc = req.body.description.trim();
        if (
          cleanDesc.length < 10 ||
          cleanDesc.length > 500 ||
          !/[a-zA-Z]/.test(cleanDesc)
        ) {
          return res.status(400).json({
            success: false,
            error: { message: 'Invalid course description' },
          });
        }
        updates.description = cleanDesc;
      }

      if (['DRAFT', 'PUBLISHED'].includes(req.body.status)) {
        updates.status = req.body.status;
      }

      const updated = await Course.findOneAndUpdate(
        { _id: req.params.id, tenantId: req.tenantId },
        { $set: updates },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({
          success: false,
          error: { message: 'Course not found' },
        });
      }

      res.json({ success: true, data: updated });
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
      const deleted = await Course.findOneAndDelete({
        _id: req.params.id,
        tenantId: req.tenantId,
      });

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: { message: 'Course not found' },
        });
      }

      res.json({ success: true, message: 'Course deleted successfully' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;