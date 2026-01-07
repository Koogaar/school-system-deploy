const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const path = require('path'); // Add this

const authRoutes = require('./routes/authRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes'); // New Route

app.use(cors());
app.use(express.json());
// Serve static files from the 'public' directory (React build)
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/schools', require('./routes/schoolRoutes'));
app.use('/api/classes', require('./routes/classRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/portal', require('./routes/studentPortalRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/schedules', require('./routes/scheduleRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/grades', require('./routes/gradeRoutes'));
app.use('/api/fees', require('./routes/feeRoutes'));
app.use('/api/discipline', require('./routes/disciplineRoutes'));
app.use('/api/parents', require('./routes/parentRoutes'));
app.use('/api/subscriptions', subscriptionRoutes);

// API Root
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to the School Management System API' });
});

// Catch-all handler for any request that doesn't match an API route
// Send back React's index.html file.
app.get('(.*)', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  setInterval(() => {
    // Keep process alive
  }, 10000);
});
