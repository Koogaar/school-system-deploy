const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Login with student roll number
exports.loginWithRollNumber = async (req, res) => {
    const { rollNumber, password } = req.body;

    try {
        // Find student by roll number
        const [students] = await pool.query(
            'SELECT * FROM students WHERE roll_number = ?',
            [rollNumber]
        );

        if (students.length === 0) {
            return res.status(401).json({ message: 'Invalid roll number or password' });
        }

        const student = students[0];

        // For now, we'll use a simple password check
        // In production, you'd hash passwords in the students table too
        if (password !== student.password) {
            return res.status(401).json({ message: 'Invalid roll number or password' });
        }

        // Generate token
        const token = jwt.sign(
            { id: student.id, role: 'student', rollNumber: student.roll_number },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: student.id,
                name: student.name,
                rollNumber: student.roll_number,
                class: student.class_id,
                role: 'student'
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get student dashboard data
exports.getStudentDashboard = async (req, res) => {
    const { rollNumber } = req.params;

    try {
        // Get student info
        const [students] = await pool.query(
            'SELECT * FROM students WHERE roll_number = ?',
            [rollNumber]
        );

        if (students.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = students[0];

        // Get grades
        const [grades] = await pool.query(
            'SELECT * FROM grades WHERE student_id = ?',
            [student.id]
        );

        // Get attendance
        const [attendance] = await pool.query(
            'SELECT * FROM attendance WHERE student_id = ?',
            [student.id]
        );

        res.json({
            student,
            grades,
            attendance
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
