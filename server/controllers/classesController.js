const pool = require('../db');

// Get all classes for a school
exports.getClassesBySchool = async (req, res) => {
    const { schoolId } = req.params;
    try {
        const [classes] = await pool.query(
            'SELECT c.*, u.name as teacher_name FROM classes c LEFT JOIN users u ON c.teacher_id = u.id WHERE c.school_id = ?',
            [schoolId]
        );
        res.json(classes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get classes assigned to a teacher
exports.getClassesByTeacher = async (req, res) => {
    const { teacherId } = req.params;
    try {
        const [classes] = await pool.query(
            'SELECT * FROM classes WHERE teacher_id = ?',
            [teacherId]
        );
        res.json(classes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create class
exports.createClass = async (req, res) => {
    const { name, gradeLevel, teacherId, schoolId } = req.body;
    try {
        await pool.query(
            'INSERT INTO classes (school_id, name, grade_level, teacher_id) VALUES (?, ?, ?, ?)',
            [schoolId, name, gradeLevel, teacherId || null]
        );
        res.status(201).json({ message: 'Class created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update class
exports.updateClass = async (req, res) => {
    const { id } = req.params;
    const { name, gradeLevel, teacherId } = req.body;
    try {
        await pool.query(
            'UPDATE classes SET name = ?, grade_level = ?, teacher_id = ? WHERE id = ?',
            [name, gradeLevel, teacherId || null, id]
        );
        res.json({ message: 'Class updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete class
exports.deleteClass = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM classes WHERE id = ?', [id]);
        res.json({ message: 'Class deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
