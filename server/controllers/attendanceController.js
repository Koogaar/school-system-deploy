const pool = require('../db');

// Get attendance for a class by date range
exports.getAttendanceByClass = async (req, res) => {
    const { classId, startDate, endDate } = req.query;

    try {
        const [attendance] = await pool.query(
            'SELECT * FROM attendance WHERE class_id = ? AND date BETWEEN ? AND ?',
            [classId, startDate, endDate]
        );
        res.json(attendance);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark attendance (create or update)
exports.markAttendance = async (req, res) => {
    const { studentId, classId, date, period, status } = req.body;

    try {
        // Check if attendance exists
        const [existing] = await pool.query(
            'SELECT * FROM attendance WHERE student_id = ? AND class_id = ? AND date = ? AND period = ?',
            [studentId, classId, date, period]
        );

        if (existing.length > 0) {
            // Update
            await pool.query(
                'UPDATE attendance SET status = ? WHERE id = ?',
                [status, existing[0].id]
            );
        } else {
            // Create
            await pool.query(
                'INSERT INTO attendance (student_id, class_id, date, period, status) VALUES (?, ?, ?, ?, ?)',
                [studentId, classId, date, period, status]
            );
        }

        res.json({ message: 'Attendance marked successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Bulk mark attendance
exports.bulkMarkAttendance = async (req, res) => {
    const { attendanceData } = req.body; // Array of {studentId, classId, date, period, status}

    try {
        for (const record of attendanceData) {
            const { studentId, classId, date, period, status } = record;

            const [existing] = await pool.query(
                'SELECT * FROM attendance WHERE student_id = ? AND class_id = ? AND date = ? AND period = ?',
                [studentId, classId, date, period]
            );

            if (existing.length > 0) {
                await pool.query(
                    'UPDATE attendance SET status = ? WHERE id = ?',
                    [status, existing[0].id]
                );
            } else {
                await pool.query(
                    'INSERT INTO attendance (student_id, class_id, date, period, status) VALUES (?, ?, ?, ?, ?)',
                    [studentId, classId, date, period, status]
                );
            }
        }

        res.json({ message: 'Bulk attendance marked successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
