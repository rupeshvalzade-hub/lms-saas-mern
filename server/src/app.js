const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const routes = require('./routes');
const userRoutes = require('./modules/users/user.routes');
const certificateRoutes = require('./modules/certificates/certificate.routes');
const auditRoutes = require('./modules/audit/audit.routes');
const errorHandler = require('./middleware/error.middleware');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/certificates', certificateRoutes);
app.use('/api/v1/audit-logs', auditRoutes);
app.use('/api/v1', routes);
app.use(errorHandler);

module.exports = app;