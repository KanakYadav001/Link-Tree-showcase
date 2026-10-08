const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const { clientOrigin, nodeEnv } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());
if (nodeEnv !== 'test') app.use(morgan(nodeEnv === 'production' ? 'combined' : 'dev'));

// Coarse global limit; tighten per-route (e.g. /auth/login) once brute-force
// protection is actually designed.
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

app.use('/api', require('./routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
