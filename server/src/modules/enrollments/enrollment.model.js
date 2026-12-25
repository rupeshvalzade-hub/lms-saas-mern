const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    completedLessons: [{ type: String }],
    progressPercent: { type: Number, default: 0 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

enrollmentSchema.index(
  { tenantId: 1, courseId: 1, studentId: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Enrollment || mongoose.model('Enrollment', enrollmentSchema);