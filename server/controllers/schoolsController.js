const pool = require('../db');

exports.updateSchool = async (req, res) => {
    const { id } = req.params;
    const { name, address, contact_email, contact_phone, logo } = req.body;

    try {
        await pool.query(
            'UPDATE schools SET name = ?, address = ?, contact_email = ?, contact_phone = ?, logo = ? WHERE id = ?',
            [name, address, contact_email, contact_phone, logo, id]
        );
        res.json({ message: 'School updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteSchool = async (req, res) => {
    const { id } = req.params;

    const connection = await pool.getConnection ? await pool.getConnection() : pool;
    // Note: If pool is not a promise-pool with getConnection (sqlite wrapper), we use it directly. 
    // Since our db/index.js wraps pool.query, transaction support might be limited or require checking the wrapper.
    // Given the wrapper in step 16, it doesn't expose explicit transaction methods on `db` object easily unless we used `db.database`.
    // However, for SQLite, we can just run queries sequentially. If it fails halfway, data might be inconsistent, 
    // but without a robust transaction wrapper on the custom db object, sequential is the best we can do in this patch.

    try {
        // 1. Get all student IDs for this school
        const [students] = await pool.query('SELECT id FROM students WHERE school_id = ?', [id]);
        const studentIds = students.map(s => s.id);

        if (studentIds.length > 0) {
            // 2. Delete data dependent on students
            // Use IN clause
            const placeholders = studentIds.map(() => '?').join(',');
            await pool.query(`DELETE FROM fees WHERE student_id IN (${placeholders})`, studentIds);
            await pool.query(`DELETE FROM grades WHERE student_id IN (${placeholders})`, studentIds);
            await pool.query(`DELETE FROM attendance WHERE student_id IN (${placeholders})`, studentIds);

            // Delete students
            await pool.query(`DELETE FROM students WHERE school_id = ?`, [id]);
        }

        // 3. Delete classes
        await pool.query('DELETE FROM classes WHERE school_id = ?', [id]);

        // 4. Delete users (teachers, admins, etc)
        await pool.query('DELETE FROM users WHERE school_id = ?', [id]);

        // 5. Delete the school
        await pool.query('DELETE FROM schools WHERE id = ?', [id]);

        res.json({ message: 'School and all related data deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error deleting school' });
    }
};

exports.createSchool = async (req, res) => {
    const { name, address, contact_email, contact_phone } = req.body;

    try {
        const [result] = await pool.query(
            'INSERT INTO schools (name, address, contact_email, contact_phone) VALUES (?, ?, ?, ?)',
            [name, address, contact_email, contact_phone]
        );
        res.status(201).json({ message: 'School created successfully', schoolId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllSchools = async (req, res) => {
    try {
        const [schools] = await pool.query('SELECT * FROM schools');
        res.json(schools);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getSchoolById = async (req, res) => {
    const { id } = req.params;
    try {
        const [schools] = await pool.query('SELECT * FROM schools WHERE id = ?', [id]);
        if (schools.length === 0) {
            return res.status(404).json({ message: 'School not found' });
        }
        res.json(schools[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
