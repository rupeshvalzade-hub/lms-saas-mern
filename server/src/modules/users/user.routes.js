const router = require('express').Router();
const mongoose = require('mongoose');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');
const { logAudit } = require('../audit/audit.service');

const User = mongoose.models.User || require('../auth/auth.model');

router.use(authenticate, enforceTenant, authorizeRoles('super_admin', 'admin'));

router.get('/', async (req, res, next) => {
  try {
    const users = await User.find({ tenantId: req.tenantId })
      .select('firstName lastName email role tenantId createdAt')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    const allowed = ['student', 'instructor', 'admin'];
    if (!allowed.includes(role)) {
      return res
        .status(400)
        .json({ success: false, error: { message: 'Invalid role' } });
    }

    const updated = await User.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { role },
      { new: true }
    ).select('firstName lastName email role tenantId');

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, error: { message: 'User not found' } });
    }

    await logAudit({
      tenantId: req.tenantId,
      actor: req.user,
      action: 'ROLE_UPDATED',
      targetType: 'User',
      targetId: updated._id,
      metadata: { email: updated.email, newRole: role },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;