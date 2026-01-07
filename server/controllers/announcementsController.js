const pool = require('../db');

exports.createAnnouncement = async (req, res) => {
    const { title, content, target_role, school_id, created_by } = req.body;
    try {
        await pool.query(
            'INSERT INTO announcements (school_id, title, content, target_role, created_by) VALUES (?, ?, ?, ?, ?)',
            [school_id, title, content, target_role || 'all', created_by]
        );
        res.status(201).json({ message: 'Announcement created' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAnnouncements = async (req, res) => {
    const { schoolId } = req.params;
    const { role } = req.query; // Filter by user role if needed

    try {
        let query = 'SELECT a.*, u.name as author FROM announcements a LEFT JOIN users u ON a.created_by = u.id WHERE a.school_id = ?';
        const params = [schoolId];

        if (role && role !== 'super_admin' && role !== 'school_admin' && role !== 'teacher') {
            // Students/Parents see 'all' + their role
            // Teachers acting as users to view announcements might see 'all' + 'teacher'
            query += ' AND (target_role = "all" OR target_role = ?)';
            params.push(role);
        } else if (role === 'teacher') {
            // specific logic for teachers if they have a dashboard view?
            // Usually teachers see 'all' and 'teacher'.
            query += ' AND (target_role = "all" OR target_role = "teacher")';
        }

        query += ' ORDER BY created_at DESC';

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteAnnouncement = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM announcements WHERE id = ?', [id]);
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
