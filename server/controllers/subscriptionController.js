const pool = require('../db');

// Get payments for a specific school
exports.getPaymentsBySchool = async (req, res) => {
    const { schoolId } = req.params;
    try {
        const [payments] = await pool.query(
            'SELECT * FROM school_payments WHERE school_id = ? ORDER BY due_date DESC',
            [schoolId]
        );
        res.json(payments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new rent/subscription charge
exports.createPayment = async (req, res) => {
    const { schoolId, amount, customAmount, dueDate, description } = req.body;

    // Use customAmount if amount is 'custom'
    const finalAmount = amount === 'custom' ? customAmount : amount;

    if (!schoolId || !finalAmount || !dueDate) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        await pool.query(
            'INSERT INTO school_payments (school_id, amount, due_date, description, status) VALUES (?, ?, ?, ?, ?)',
            [schoolId, finalAmount, dueDate, description || 'Monthly Rent', 'pending']
        );
        res.status(201).json({ message: 'Payment request created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark payment as paid
exports.updatePaymentStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'paid' or 'pending'

    try {
        const paidDate = status === 'paid' ? new Date().toISOString().split('T')[0] : null;

        await pool.query(
            'UPDATE school_payments SET status = ?, paid_date = ? WHERE id = ?',
            [status, paidDate, id]
        );

        res.json({ message: 'Payment status updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get stats for all schools (for dashboard overview if needed)
exports.getAllOverdue = async (req, res) => {
    try {
        const [overdue] = await pool.query(`
            SELECT sp.*, s.name as school_name 
            FROM school_payments sp 
            JOIN schools s ON sp.school_id = s.id 
            WHERE sp.status = 'pending' AND sp.due_date < date('now')
        `);
        res.json(overdue);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all payments (global view for Super Admin)
exports.getAllPayments = async (req, res) => {
    try {
        const [payments] = await pool.query(`
            SELECT sp.*, s.name as school_name 
            FROM school_payments sp 
            JOIN schools s ON sp.school_id = s.id 
            ORDER BY sp.due_date DESC
        `);
        res.json(payments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
