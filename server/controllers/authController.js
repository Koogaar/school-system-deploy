const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const { name, email, password, role, school_id } = req.body;

    try {
        // Check if user exists
        const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert user
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash, role, school_id) VALUES (?, ?, ?, ?, ?)',
            [name, email, passwordHash, role, school_id]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        console.log('Login attempt for:', email);
        console.log('Password length received:', password.length);

        // Check user by email OR name (for phone login)
        const [users] = await pool.query('SELECT * FROM users WHERE email = ? OR name = ?', [email, email]);
        if (users.length === 0) {
            console.log('Login failed: User not found in DB');
            return res.status(400).json({ message: 'Invalid credentials (User not found)' });
        }

        const user = users[0];
        console.log('User found:', user.email, 'Role:', user.role);
        console.log('Stored hash:', user.password_hash);

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        console.log('Password match result:', isMatch);

        if (!isMatch) {
            console.log('Login failed: Password mismatch');
            return res.status(400).json({ message: 'Invalid credentials (Password mismatch)' });
        }

        // Generate JWT
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                school_id: user.school_id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '1d' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, name: user.name, role: user.role, school_id: user.school_id } });
            }
        );
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
