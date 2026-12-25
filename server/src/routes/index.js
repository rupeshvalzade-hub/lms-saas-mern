const router = require('express').Router();

const mount = (basePath, relPath) => {
  const mod = require(relPath);
  const handler = mod && mod.router ? mod.router : mod;
  if (typeof handler !== 'function') {
    throw new Error(`Invalid router export in ${relPath} (got ${typeof handler})`);
  }
  router.use(basePath, handler);
};

mount('/auth', '../modules/auth/auth.routes');
mount('/courses', '../modules/courses/course.routes');
mount('/enrollments', '../modules/enrollments/enrollment.routes');
mount('/analytics', '../modules/analytics/analytics.routes');

module.exports = router;