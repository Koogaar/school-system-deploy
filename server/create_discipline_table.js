const db = require('./db');

async function createDisciplineTable() {
    try {
        console.log('Creating discipline_records table...');

        await db.query(`
            CREATE TABLE IF NOT EXISTS discipline_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                school_id INTEGER NOT NULL,
                mistake_type TEXT NOT NULL,
                severity TEXT NOT NULL,
                description TEXT NOT NULL,
                action_taken TEXT NOT NULL,
                incident_date DATE NOT NULL,
                recorded_by INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES students(id),
                FOREIGN KEY (school_id) REFERENCES schools(id),
                FOREIGN KEY (recorded_by) REFERENCES users(id)
            )
        `);

        console.log('✓ discipline_records table created successfully');
    } catch (error) {
        console.error('Error creating discipline_records table:', error);
    }
    process.exit(0);
}

createDisciplineTable();
