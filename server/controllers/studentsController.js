const pool = require('../db');
const bcrypt = require('bcrypt');

// Get all students for a school
exports.getStudentsBySchool = async (req, res) => {
    const { schoolId } = req.params;
    try {
        // Fetch from students table. 
        const [students] = await pool.query(
            'SELECT * FROM students WHERE school_id = ?',
            [schoolId]
        );
        res.json(students);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create student
exports.createStudent = async (req, res) => {
    const { name, rollNumber, password, classId, schoolId, dateOfBirth, parentName, parentPhone, photo, registrationDate } = req.body;

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Create User Account (for consistent Auth across system)
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        const email = `${rollNumber}_${schoolId}@student.local`;

        const [userRes] = await connection.query(
            'INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [schoolId, name, email, hash, 'student']
        );
        const userId = userRes.insertId;

        // 2. Handle Parent Account (Phone Key)
        let parentUserId = null;
        if (parentPhone) {
            // Check if parent user exists by NAME (which stores phone)
            const [existingParent] = await connection.query('SELECT id FROM users WHERE name = ?', [parentPhone]);

            if (existingParent.length > 0) {
                parentUserId = existingParent[0].id;
            } else {
                // Create new Parent User
                const parentPwdHash = await bcrypt.hash('parent123', 10);
                const parentEmail = `parent_${parentPhone}@school.local`; // Dummy unique email

                const [newParent] = await connection.query(
                    'INSERT INTO users (school_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
                    [schoolId, parentPhone, parentEmail, parentPwdHash, 'parent']
                );
                parentUserId = newParent.insertId;
            }
        }

        // 3. Create Student Record
        await connection.query(
            'INSERT INTO students (user_id, parent_user_id, school_id, class_id, name, roll_number, password, date_of_birth, parent_name, parent_phone, photo, registration_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, parentUserId, schoolId, classId || null, name, rollNumber, hash, dateOfBirth, parentName, parentPhone, photo, registrationDate]
        );

        await connection.commit();
        res.status(201).json({ message: 'Student created successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY' || error.message.includes('UNIQUE') || error.message.includes('SQLITE_CONSTRAINT')) {
            return res.status(400).json({ message: 'Student with this Roll Number/Email already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};

// Update student
exports.updateStudent = async (req, res) => {
    const { id } = req.params;
    const { name, rollNumber, classId, dateOfBirth, parentName, parentPhone, photo, registrationDate, password } = req.body;

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Update Student Table
        let updateSql = 'UPDATE students SET name = ?, roll_number = ?, class_id = ?, date_of_birth = ?, parent_name = ?, parent_phone = ?, photo = ?, registration_date = ?';
        const params = [name, rollNumber, classId || null, dateOfBirth, parentName, parentPhone, photo, registrationDate];

        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            updateSql += ', password = ?';
            params.push(hash);

            // Also update user password if linked
            const [sRows] = await connection.query('SELECT user_id FROM students WHERE id = ?', [id]);
            if (sRows.length > 0 && sRows[0].user_id) {
                await connection.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, sRows[0].user_id]);
            }
        }

        updateSql += ' WHERE id = ?';
        params.push(id);

        await connection.query(updateSql, params);

        // Ensure user name defaults match
        const [sRows] = await connection.query('SELECT user_id FROM students WHERE id = ?', [id]);
        if (sRows.length > 0 && sRows[0].user_id) {
            await connection.query('UPDATE users SET name = ? WHERE id = ?', [name, sRows[0].user_id]);
        }

        await connection.commit();
        res.json({ message: 'Student updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};

// Delete student
exports.deleteStudent = async (req, res) => {
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Find linked user
        const [rows] = await connection.query('SELECT user_id FROM students WHERE id = ?', [id]);

        await connection.query('DELETE FROM students WHERE id = ?', [id]);

        if (rows.length > 0 && rows[0].user_id) {
            await connection.query('DELETE FROM users WHERE id = ?', [rows[0].user_id]);
        }

        await connection.commit();
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};
