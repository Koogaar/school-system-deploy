const db = require('../db');

// Get all discipline records for a school
exports.getRecordsBySchool = async (req, res) => {
    try {
        const { schoolId } = req.params;

        const [records] = await db.query(`
            SELECT 
                dr.*,
                s.name as student_name,
                s.roll_number,
                u.name as teacher_name
            FROM discipline_records dr
            JOIN students s ON dr.student_id = s.id
            JOIN users u ON dr.recorded_by = u.id
            WHERE dr.school_id = ?
            ORDER BY dr.incident_date DESC, dr.created_at DESC
        `, [schoolId]);

        res.json(records);
    } catch (error) {
        console.error('Error fetching discipline records:', error);
        res.status(500).json({ message: 'Failed to fetch discipline records' });
    }
};

// Get discipline records for a specific student (for parent portal)
exports.getRecordsByStudent = async (req, res) => {
    try {
        const { studentId } = req.params;

        const [records] = await db.query(`
            SELECT 
                dr.*,
                u.name as teacher_name
            FROM discipline_records dr
            JOIN users u ON dr.recorded_by = u.id
            WHERE dr.student_id = ?
            ORDER BY dr.incident_date DESC, dr.created_at DESC
        `, [studentId]);

        res.json(records);
    } catch (error) {
        console.error('Error fetching student discipline records:', error);
        res.status(500).json({ message: 'Failed to fetch student records' });
    }
};

// Create new discipline record (teachers and school admins)
exports.createRecord = async (req, res) => {
    try {
        const { student_id, school_id, mistake_type, severity, description, action_taken, incident_date } = req.body;
        const recorded_by = req.user.id;

        // Validate required fields
        if (!student_id || !school_id || !mistake_type || !severity || !description || !action_taken || !incident_date) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const [result] = await db.query(`
            INSERT INTO discipline_records 
            (student_id, school_id, mistake_type, severity, description, action_taken, incident_date, recorded_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [student_id, school_id, mistake_type, severity, description, action_taken, incident_date, recorded_by]);

        res.status(201).json({
            message: 'Discipline record created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Error creating discipline record:', error);
        res.status(500).json({ message: 'Failed to create discipline record' });
    }
};

// Update discipline record (school admins only)
exports.updateRecord = async (req, res) => {
    try {
        // Check if user is school_admin
        if (req.user.role !== 'school_admin') {
            return res.status(403).json({ message: 'Only school admins can edit discipline records' });
        }

        const { id } = req.params;
        const { mistake_type, severity, description, action_taken, incident_date } = req.body;

        await db.query(`
            UPDATE discipline_records 
            SET mistake_type = ?, severity = ?, description = ?, action_taken = ?, incident_date = ?
            WHERE id = ?
        `, [mistake_type, severity, description, action_taken, incident_date, id]);

        res.json({ message: 'Discipline record updated successfully' });
    } catch (error) {
        console.error('Error updating discipline record:', error);
        res.status(500).json({ message: 'Failed to update discipline record' });
    }
};

// Delete discipline record (school admins only)
exports.deleteRecord = async (req, res) => {
    try {
        // Check if user is school_admin
        if (req.user.role !== 'school_admin') {
            return res.status(403).json({ message: 'Only school admins can delete discipline records' });
        }

        const { id } = req.params;

        await db.query('DELETE FROM discipline_records WHERE id = ?', [id]);

        res.json({ message: 'Discipline record deleted successfully' });
    } catch (error) {
        console.error('Error deleting discipline record:', error);
        res.status(500).json({ message: 'Failed to delete discipline record' });
    }
};
