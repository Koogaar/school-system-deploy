const pool = require('../db');

// Get all teachers for a school
exports.getTeachersBySchool = async (req, res) => {
    const { schoolId } = req.params;
    try {
        const [teachers] = await pool.query(
            'SELECT id, name, email, subject, phone FROM users WHERE school_id = ? AND role = "teacher"',
            [schoolId]
        );
        res.json(teachers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create teacher
exports.createTeacher = async (req, res) => {
    const { name, email, password, subject, phone, schoolId } = req.body;

    try {
        const bcrypt = require('bcrypt');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await pool.query(
            'INSERT INTO users (school_id, name, email, password_hash, role, subject, phone) VALUES (?, ?, ?, ?, "teacher", ?, ?)',
            [schoolId, name, email, passwordHash, subject, phone]
        );

        res.status(201).json({ message: 'Teacher created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update teacher
exports.updateTeacher = async (req, res) => {
    const { id } = req.params;
    const { name, email, subject, phone } = req.body;

    try {
        await pool.query(
            'UPDATE users SET name = ?, email = ?, subject = ?, phone = ? WHERE id = ?',
            [name, email, subject, phone, id]
        );
        res.json({ message: 'Teacher updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete teacher
exports.deleteTeacher = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM users WHERE id = ? AND role = "teacher"', [id]);
        res.json({ message: 'Teacher deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
