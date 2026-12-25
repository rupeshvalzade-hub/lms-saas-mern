const AuditLog = require('./audit.model');

async function logAudit({
  tenantId,
  actor,
  action,
  targetType,
  targetId = '',
  metadata = {},
}) {
  try {
    await AuditLog.create({
      tenantId,
      actorId: actor?.sub || null,
      actorEmail: actor?.email || 'system',
      actorRole: actor?.role || 'system',
      action,
      targetType,
      targetId: String(targetId || ''),
      metadata,
    });
  } catch (err) {
    // Audit logging should never crash the primary request
    console.error('Audit log error:', err.message);
  }
}

module.exports = { logAudit };