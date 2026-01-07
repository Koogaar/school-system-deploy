try { require('express'); console.log('express ok'); } catch (e) { console.error('express missing'); }
try { require('cors'); console.log('cors ok'); } catch (e) { console.error('cors missing'); }
try { require('dotenv'); console.log('dotenv ok'); } catch (e) { console.error('dotenv missing'); }

const fs = require('fs');
const path = require('path');

const routes = [
    './routes/authRoutes',
    './routes/schoolRoutes',
    './routes/classRoutes',
    './routes/userRoutes',
    './routes/studentPortalRoutes',
    './routes/teacherRoutes',
    './routes/studentRoutes',
    './routes/attendanceRoutes',
    './routes/scheduleRoutes',
    './routes/settingsRoutes',
    './routes/announcementRoutes',
    './routes/gradeRoutes',
    './routes/feeRoutes',
    './routes/disciplineRoutes'
];

routes.forEach(r => {
    try {
        require(r);
        console.log(r + ' ok');
    } catch (e) {
        console.error(r + ' FAILED: ' + e.message);
    }
});
