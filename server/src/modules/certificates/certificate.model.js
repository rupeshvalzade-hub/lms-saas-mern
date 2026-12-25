const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enrollment',
      required: true,
      unique: true,
    },
    certificateCode: { type: String, required: true, unique: true, index: true },
    studentName: { type: String, required: true },
    courseTitle: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

certificateSchema.index({ tenantId: 1, studentId: 1, courseId: 1 }, { unique: true });

module.exports =
  mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema);