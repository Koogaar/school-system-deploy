const pool = require('./db');

const migrate = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS school_payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                school_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                due_date DATE NOT NULL,
                paid_date DATE,
                status TEXT CHECK(status IN ('pending', 'paid', 'overdue')) DEFAULT 'pending',
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (school_id) REFERENCES schools(id)
            );
        `);
        console.log('Successfully created school_payments table');
    } catch (error) {
        console.error('Migration failed:', error);
    }
};

migrate();
