const express   = require('express');
const cors      = require('cors');
const dotenv    = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin:       '*',
  methods:      ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'user-email']
}));

app.use('/api/auth',         require('./routes/auth'));
app.use('/api/jobs',         require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/admin',        require('./routes/admin'));

app.get('/', (req, res) => {
  res.json({
    success:  true,
    message:  '🚀 HireHub API is running!',
    version:  '1.0.0',
    endpoints: {
      auth:         '/api/auth',
      jobs:         '/api/jobs',
      applications: '/api/applications',
      admin:        '/api/admin'
    }
  });
});

app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  console.error('❌', err.message);
  res.status(500).json({ success: false, message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║   🚀 HireHub Backend Server          ║');
  console.log(`║   http://localhost:${PORT}              ║`);
  console.log('║   Press Ctrl+C to stop               ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');
  console.log('📌 Available routes:');
  console.log('   GET  /');
  console.log('   POST /api/auth/register');
  console.log('   POST /api/auth/login');
  console.log('   GET  /api/auth/me');
  console.log('   GET  /api/jobs');
  console.log('   POST /api/jobs');
  console.log('   POST /api/applications');
  console.log('   GET  /api/applications/my');
  console.log('   GET  /api/admin/stats');
  console.log('');
});
