const pool = require('../db');

// Get all fees for a school (can filter by class or student)
exports.getFeesBySchool = async (req, res) => {
    const { schoolId } = req.params;
    const { classId, studentId, startDate, endDate, status } = req.query;

    let sql = `
        SELECT f.*, s.name as student_name, s.roll_number, c.name as class_name 
        FROM fees f 
        JOIN students s ON f.student_id = s.id 
        LEFT JOIN classes c ON s.class_id = c.id 
        WHERE s.school_id = ?
    `;
    const params = [schoolId];

    if (classId) {
        sql += ' AND s.class_id = ?';
        params.push(classId);
    }
    if (studentId) {
        sql += ' AND f.student_id = ?';
        params.push(studentId);
    }
    if (status) {
        sql += ' AND f.status = ?';
        params.push(status);
    }
    // Add sorting
    sql += ' ORDER BY f.due_date DESC';

    try {
        const [fees] = await pool.query(sql, params);
        res.json(fees);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create fee (Single or Bulk)
exports.createFee = async (req, res) => {
    const { schoolId, studentId, classId, title, description, amount, dueDate } = req.body;

    // Validation
    if (!amount || !title) {
        return res.status(400).json({ message: 'Amount and Title are required' });
    }

    try {
        if (studentId) {
            // Single student
            await pool.query(
                'INSERT INTO fees (student_id, title, description, amount, due_date, status, paid_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [studentId, title, description, amount, dueDate, 'pending', 0]
            );
        } else if (classId) {
            // Bulk for class
            // Get all students in class
            const [students] = await pool.query('SELECT id FROM students WHERE class_id = ?', [classId]);

            if (students.length === 0) {
                return res.status(404).json({ message: 'No students found in this class' });
            }

            for (const student of students) {
                await pool.query(
                    'INSERT INTO fees (student_id, title, description, amount, due_date, status, paid_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [student.id, title, description, amount, dueDate, 'pending', 0]
                );
            }
        } else {
            return res.status(400).json({ message: 'Student ID or Class ID is required' });
        }

        res.status(201).json({ message: 'Fee(s) created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update fee (e.g. mark as paid, update amount)
exports.updateFee = async (req, res) => {
    const { id } = req.params;
    const { status, paidAmount, paidDate } = req.body;

    try {
        // Logic to update status automatically if paidAmount >= total amount?
        // For now, trust the frontend or explicit status update.

        let sql = 'UPDATE fees SET ';
        const params = [];
        const updates = [];

        if (status) {
            updates.push('status = ?');
            params.push(status);
        }
        if (paidAmount !== undefined) {
            updates.push('paid_amount = ?');
            params.push(paidAmount);
        }
        if (paidDate) {
            updates.push('paid_date = ?');
            params.push(paidDate);
        }

        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        sql += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        await pool.query(sql, params);
        res.json({ message: 'Fee updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete fee
exports.deleteFee = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM fees WHERE id = ?', [id]);
        res.json({ message: 'Fee deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
