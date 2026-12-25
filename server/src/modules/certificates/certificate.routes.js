const crypto = require('crypto');
const router = require('express').Router();
const Certificate = require('./certificate.model');
const Enrollment = require('../enrollments/enrollment.model');
const User = require('../auth/auth.model');
const {
  authenticate,
  authorizeRoles,
  enforceTenant,
} = require('../../middleware/auth.middleware');
const { logAudit } = require('../audit/audit.service');

function generateCode() {
  return `LMS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

// Public endpoint: verify certificate by code (no login required)
router.get('/verify/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const cert = await Certificate.findOne({ certificateCode: code }).select(
      'certificateCode studentName courseTitle tenantId issuedAt'
    );

    if (!cert) {
      return res.status(404).json({
        success: false,
        error: { message: 'Certificate not found or invalid code' },
      });
    }

    res.json({ success: true, data: cert });
  } catch (err) {
    next(err);
  }
});

// Protected routes
router.use(authenticate, enforceTenant);

// Student's issued certificates
router.get('/my', authorizeRoles('student'), async (req, res, next) => {
  try {
    const certs = await Certificate.find({
      tenantId: req.tenantId,
      studentId: req.user.sub,
    }).sort({ issuedAt: -1 });

    res.json({ success: true, data: certs });
  } catch (err) {
    next(err);
  }
});

// Issue (or return existing) certificate for a completed enrollment
router.post('/issue/:enrollmentId', authorizeRoles('student'), async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      _id: req.params.enrollmentId,
      tenantId: req.tenantId,
      studentId: req.user.sub,
    }).populate('courseId');

    if (!enrollment || !enrollment.courseId) {
      return res
        .status(404)
        .json({ success: false, error: { message: 'Enrollment not found' } });
    }

    if (enrollment.progressPercent < 100 && !enrollment.completedAt) {
      return res.status(400).json({
        success: false,
        error: { message: 'Complete 100% of the course to unlock certificate' },
      });
    }

    let cert = await Certificate.findOne({
      tenantId: req.tenantId,
      enrollmentId: enrollment._id,
    });

    if (!cert) {
      const student = await User.findById(req.user.sub).select('firstName lastName');
      const studentName = `${student?.firstName || ''} ${student?.lastName || ''}`.trim() || 'Student';

      cert = await Certificate.create({
        tenantId: req.tenantId,
        studentId: req.user.sub,
        courseId: enrollment.courseId._id,
        enrollmentId: enrollment._id,
        certificateCode: generateCode(),
        studentName,
        courseTitle: enrollment.courseId.title,
      });

      await logAudit({
        tenantId: req.tenantId,
        actor: req.user,
        action: 'CERT_ISSUED',
        targetType: 'Certificate',
        targetId: cert._id,
        metadata: {
          certificateCode: cert.certificateCode,
          courseTitle: cert.courseTitle,
          studentName: cert.studentName,
        },
      });
    }

    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    next(err);
  }
});

module.exports = router;