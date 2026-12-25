const router = require('express').Router();
const AuditLog = require('./audit.model');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');

router.use(authenticate, enforceTenant, authorizeRoles('super_admin', 'admin'));

// GET /api/v1/audit-logs
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const logs = await AuditLog.find({ tenantId: req.tenantId })
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;