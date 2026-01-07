const pool = require('../db');

exports.getChildren = async (req, res) => {
    try {
        const parentUserId = req.user.id;

        // Fetch children linked to this parent user
        const [children] = await pool.query(
            'SELECT * FROM students WHERE parent_user_id = ? ORDER BY name ASC',
            [parentUserId]
        );

        res.json(children);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
