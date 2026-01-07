const pool = require('../db');
const bcrypt = require('bcrypt');

exports.getUsersBySchool = async (req, res) => {
    const { schoolId } = req.params;
    try {
        const [users] = await pool.query('SELECT id, name, email, role FROM users WHERE school_id = ?', [schoolId]);
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, name, email, role, school_id FROM users');
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, email, password, role, school_id } = req.body;

    try {
        if (password) {
            // Update with new password
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);
            await pool.query(
                'UPDATE users SET name = ?, email = ?, password_hash = ?, role = ?, school_id = ? WHERE id = ?',
                [name, email, passwordHash, role, school_id, id]
            );
        } else {
            // Update without changing password
            await pool.query(
                'UPDATE users SET name = ?, email = ?, role = ?, school_id = ? WHERE id = ?',
                [name, email, role, school_id, id]
            );
        }
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
