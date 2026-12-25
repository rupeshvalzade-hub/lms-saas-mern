const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_ACCESS_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, error: { message: 'Invalid or expired token' } });
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ success: false, error: { message: 'Forbidden' } });
  }
  next();
};

const enforceTenant = (req, res, next) => {
  if (!req.user?.tenantId) {
    return res.status(403).json({ success: false, error: { message: 'Tenant missing' } });
  }
  req.tenantId = req.user.tenantId;
  next();
};

module.exports = { authenticate, authorizeRoles, enforceTenant };