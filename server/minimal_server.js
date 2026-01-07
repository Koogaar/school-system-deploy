const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

console.log('Basics loaded');

// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/schools', require('./routes/schoolRoutes'));
// app.use('/api/classes', require('./routes/classRoutes'));
// app.use('/api/users', require('./routes/userRoutes'));
// app.use('/api/portal', require('./routes/studentPortalRoutes'));
// app.use('/api/teachers', require('./routes/teacherRoutes'));
// app.use('/api/students', require('./routes/studentRoutes'));
// app.use('/api/attendance', require('./routes/attendanceRoutes'));
// app.use('/api/schedules', require('./routes/scheduleRoutes'));
// app.use('/api/settings', require('./routes/settingsRoutes'));
// app.use('/api/announcements', require('./routes/announcementRoutes'));
// app.use('/api/grades', require('./routes/gradeRoutes'));
// app.use('/api/fees', require('./routes/feeRoutes'));
app.use('/api/discipline', require('./routes/disciplineRoutes'));

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the School Management System API' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
