const pool = require('../db');

exports.addGrade = async (req, res) => {
    const { student_id, subject, score, term, teacher_id } = req.body;
    try {
        await pool.query(
            'INSERT INTO grades (student_id, subject, score, term) VALUES (?, ?, ?, ?)',
            [student_id, subject, score, term]
        );
        res.status(201).json({ message: 'Grade added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getGradesByStudent = async (req, res) => {
    const { studentId } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM grades WHERE student_id = ? ORDER BY term DESC', [studentId]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getGradesByClass = async (req, res) => {
    const { classId } = req.params;
    const { term, subject } = req.query;

    try {
        let query = `
            SELECT g.*, s.user_id, u.name as student_name 
            FROM grades g 
            JOIN students s ON g.student_id = s.id 
            JOIN users u ON s.user_id = u.id 
            WHERE s.class_id = ?`;
        const params = [classId];

        if (term) {
            query += ' AND g.term = ?';
            params.push(term);
        }
        if (subject) {
            query += ' AND g.subject = ?';
            params.push(subject);
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.saveBulkGrades = async (req, res) => {
    const { grades } = req.body; // Expects array of { student_id, subject, score, term }

    if (!grades || !Array.isArray(grades)) {
        return res.status(400).json({ message: 'Invalid data' });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        for (const grade of grades) {
            // Check if exists
            const [existing] = await connection.query(
                'SELECT id FROM grades WHERE student_id = ? AND subject = ? AND term = ?',
                [grade.student_id, grade.subject, grade.term]
            );

            if (existing.length > 0) {
                await connection.query(
                    'UPDATE grades SET score = ? WHERE id = ?',
                    [grade.score, existing[0].id]
                );
            } else {
                await connection.query(
                    'INSERT INTO grades (student_id, subject, score, term) VALUES (?, ?, ?, ?)',
                    [grade.student_id, grade.subject, grade.score, grade.term]
                );
            }
        }

        await connection.commit();
        res.json({ message: 'Grades saved successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};
