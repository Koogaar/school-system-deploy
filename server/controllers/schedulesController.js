const pool = require('../db');

// Get schedules for a school and day
exports.getSchedules = async (req, res) => {
    const { schoolId, day } = req.query;
    try {
        const [schedules] = await pool.query(
            'SELECT * FROM schedules WHERE school_id = ? AND day = ?',
            [schoolId, day]
        );
        res.json(schedules);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Save schedules (bulk)
exports.saveSchedules = async (req, res) => {
    const { schoolId, day, schedulesData } = req.body; // Array of { className, period, subject }

    try {
        // We'll upsert (delete existing for this cell and insert new)
        // Or just checking if exists. 
        // For simplicity/performance in this specific grid view, we can loop.

        for (const item of schedulesData) {
            const { className, period, subject } = item;

            const [existing] = await pool.query(
                'SELECT id FROM schedules WHERE school_id = ? AND day = ? AND class_name = ? AND period = ?',
                [schoolId, day, className, period]
            );

            if (existing.length > 0) {
                await pool.query(
                    'UPDATE schedules SET subject = ? WHERE id = ?',
                    [subject, existing[0].id]
                );
            } else {
                await pool.query(
                    'INSERT INTO schedules (school_id, class_name, day, period, subject) VALUES (?, ?, ?, ?, ?)',
                    [schoolId, className, day, period, subject]
                );
            }
        }

        res.json({ message: 'Timetable saved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
