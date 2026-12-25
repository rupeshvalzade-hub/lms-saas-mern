const jwt = require('jsonwebtoken');
const User = require('./auth.model');

const signAccess = (user) =>
  jwt.sign(
    { sub: user._id, tenantId: user.tenantId, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
  );

const signRefresh = (user) =>
  jwt.sign(
    { sub: user._id, tenantId: user.tenantId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
  );

exports.register = async (req, res, next) => {
  try {
    const user = await User.create({
      ...req.body,
      tenantId: req.body.tenantId || 'default-tenant',
      role: req.body.role || 'student',
    });
    res.status(201).json({ success: true, data: { id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, error: { message: 'Invalid credentials' } });
    }
    const accessToken = signAccess(user);
    const refreshToken = signRefresh(user);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          tenantId: user.tenantId,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ success: false, error: { message: 'No token' } });
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.sub).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ success: false, error: { message: 'Invalid refresh token' } });
    }
    res.json({ success: true, data: { accessToken: signAccess(user) } });
  } catch {
    res.status(401).json({ success: false, error: { message: 'Invalid refresh token' } });
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.sub);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res) => {
  res.clearCookie('refreshToken');
  res.json({ success: true, message: 'Logged out' });
};